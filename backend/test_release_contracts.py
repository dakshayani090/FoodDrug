"""Focused release-contract tests for alternatives and whole-food results."""
import asyncio
import json
import unittest
from unittest.mock import patch

from fastapi import HTTPException
from starlette.requests import Request

import main


class _SequenceModel:
    def __init__(self, predictions):
        self.predictions = iter(predictions)
        self.current = None

    def predict(self, _frame):
        self.current = next(self.predictions)
        return [self.current]

    def predict_proba(self, _frame):
        probabilities = {
            0: [0.8, 0.1, 0.1],
            1: [0.1, 0.8, 0.1],
            2: [0.1, 0.1, 0.8],
        }
        return [probabilities[self.current]]


class _BatchModel:
    def __init__(self, rows):
        self.rows = rows

    def predict_proba(self, _frame):
        return self.rows


def _request():
    return Request({
        "type": "http",
        "method": "POST",
        "path": "/ai/explain",
        "headers": [],
        "client": ("127.0.0.1", 1234),
        "server": ("testserver", 80),
        "scheme": "http",
        "query_string": b"",
    })


class ReleaseContractTests(unittest.TestCase):
    def setUp(self):
        main.app.state.features = [f"feature_{i}" for i in range(28)]
        main.app.state.classes = [0, 1, 2]
        main.app.state.labels = {
            "0": "Negative interaction",
            "1": "Positive interaction",
            "2": "Non-significant interaction",
        }
        main._alternatives_cache.clear()

    def test_alternatives_include_numeric_class_and_keep_negative_exclusion(self):
        main.app.state.food_moe_cache = [
            {"name": name, "moe": [0.0] * 18}
            for name in ("Class zero", "Class one", "Class two")
        ]
        main.app.state.food_lookup = {
            name.casefold(): {"smiles": name}
            for name in ("Class zero", "Class one", "Class two")
        }
        with (
            patch.object(main, "resolve_compound", return_value={"smiles": "drug"}),
            patch.object(main, "compute_moe", return_value=[0.0] * 18),
            patch.object(main, "pairwise_from_cached", return_value=[0.0] * 18),
            patch.object(main, "cyp_flags", return_value=([0.0] * 10, set(), set(), False)),
            patch.object(main, "build_feature_row", return_value=[0.0] * 28),
        ):
            main.app.state.model = _BatchModel([
                [0.8, 0.1, 0.1],
                [0.1, 0.8, 0.1],
                [0.1, 0.1, 0.8],
            ])
            result = main.alternatives(
                main.AlternativesRequest(drug_name="test drug", top_k=10)
            )
            main._alternatives_cache.clear()
            main.app.state.model = _BatchModel([
                [0.1, 0.8, 0.1],
                [0.1, 0.8, 0.1],
                [0.1, 0.8, 0.1],
            ])
            class_one_result = main.alternatives(
                main.AlternativesRequest(drug_name="test drug", top_k=10)
            )

        self.assertEqual(
            [item["class"] for item in result["alternatives"]],
            [2],
        )
        self.assertEqual(
            [item["class_label"] for item in result["alternatives"]],
            ["Non-significant interaction"],
        )
        self.assertNotIn(
            0,
            [item["class"] for item in result["alternatives"]],
        )
        self.assertEqual(
            [item["class"] for item in class_one_result["alternatives"]],
            [1, 1, 1],
        )
        self.assertEqual(
            [item["class_label"] for item in class_one_result["alternatives"]],
            ["Positive interaction"] * 3,
        )

    def test_whole_food_returns_accounting_matching_existing_guardrail(self):
        compounds = [
            {"name": "unshared negative", "smiles": "unshared"},
            {"name": "shared negative", "smiles": "shared"},
            {"name": "positive", "smiles": "positive"},
            {"name": "neutral", "smiles": "neutral"},
        ]
        main.app.state.food_map = {
            "test food": {"food_name": "Test Food", "compounds": compounds}
        }
        main.app.state.model = _SequenceModel([0, 0, 1, 2])

        def fake_cyp_flags(_drug, food):
            enzymes = {"3A4"} if food == "shared" else set()
            return [0.0] * 10, {"3A4"}, enzymes, False

        with (
            patch.object(main, "resolve_compound", return_value={"smiles": "drug"}),
            patch.object(main, "pair_features", return_value=[0.0] * 18),
            patch.object(main, "cyp_flags", side_effect=fake_cyp_flags),
            patch.object(main, "build_feature_row", return_value=[0.0] * 28),
        ):
            result = main.predict_whole_food(
                main.WholeFoodRequest(
                    drug_name="test drug",
                    food_name="test food",
                    top_compounds=10,
                )
            )

        self.assertEqual(result["overall_class"], 0)
        self.assertEqual(result["votes"], {
            "counted": {"0": 1, "1": 1, "2": 1},
            "set_aside": {"0": 1, "1": 0, "2": 0},
        })
        flags = {compound["compound"]: compound["counted"]
                 for compound in result["all_compounds"]}
        self.assertEqual(flags, {
            "unshared negative": False,
            "shared negative": True,
            "positive": True,
            "neutral": True,
        })
        self.assertEqual(
            [item["compound"] for item in result["driving_compounds"]],
            ["shared negative"],
        )
        self.assertNotIn("grounding_strength", result)

    def test_whole_food_ai_passes_vote_context_to_provider(self):
        captured = {}

        class FakeResponse:
            status_code = 200

            @staticmethod
            def json():
                return {"candidates": [{
                    "content": {"parts": [{
                        "text": json.dumps({"summary": "Evidence summary."})
                    }]}
                }]}

        class FakeClient:
            def __init__(self, **_kwargs):
                pass

            async def __aenter__(self):
                return self

            async def __aexit__(self, *_args):
                return None

            async def post(self, _url, *, json, **_kwargs):
                captured.update(json)
                return FakeResponse()

        request = main.ExplainRequest(
            predicted_class=0,
            counts={"0": 1, "1": 1, "2": 1},
            set_aside_counts={"0": 1, "1": 0, "2": 0},
            drug="Test Drug",
            food="Test Food",
            mode="whole",
            shared_enzymes=["3A4"],
            compounds_evaluated=4,
            driving_compounds=["shared negative"],
        )
        with (
            patch.object(main, "GEMINI_API_KEY", "unit-test-key"),
            patch.object(main, "GEMINI_MODEL", "test-model"),
            patch.object(main, "GEMINI_MODEL_FALLBACK", ""),
            patch.object(main, "enforce_ai_rate_limit"),
            patch.object(main.httpx, "AsyncClient", FakeClient),
        ):
            response = asyncio.run(main.ai_explain(request, _request()))

        prompt = captured["contents"][0]["parts"][0]["text"]
        self.assertEqual(response["summary"], "Evidence summary.")
        self.assertIn('"counted": {"0": 1, "1": 1, "2": 1}', prompt)
        self.assertIn('"set_aside": {"0": 1, "1": 0, "2": 0}', prompt)
        self.assertIn('"drug": "Test Drug"', prompt)
        self.assertIn('"food": "Test Food"', prompt)
        self.assertIn('"shared_enzymes_for_driving_compounds": ["3A4"]', prompt)
        self.assertIn('"compounds_evaluated": 4', prompt)
        self.assertIn("without inferring why compounds act", captured["contents"][0]["parts"][0]["text"])

    def test_whole_food_ai_provider_failure_raises_api_error(self):
        class FailedResponse:
            status_code = 500

        class FailedClient:
            def __init__(self, **_kwargs):
                pass

            async def __aenter__(self):
                return self

            async def __aexit__(self, *_args):
                return None

            async def post(self, *_args, **_kwargs):
                return FailedResponse()

        request = main.ExplainRequest(
            predicted_class=2,
            counts={"0": 0, "1": 0, "2": 2},
            set_aside_counts={"0": 0, "1": 0, "2": 0},
            mode="whole",
            compounds_evaluated=2,
        )
        with (
            patch.object(main, "GEMINI_API_KEY", "unit-test-key"),
            patch.object(main, "GEMINI_MODEL", "test-model"),
            patch.object(main, "GEMINI_MODEL_FALLBACK", ""),
            patch.object(main, "enforce_ai_rate_limit"),
            patch.object(main.httpx, "AsyncClient", FailedClient),
        ):
            with self.assertRaises(HTTPException) as raised:
                asyncio.run(main.ai_explain(request, _request()))
        self.assertEqual(raised.exception.status_code, 502)

    def test_whole_food_ai_rejects_mismatched_vote_totals(self):
        request = main.ExplainRequest(
            predicted_class=0,
            counts={"0": 1, "1": 0, "2": 0},
            set_aside_counts={"0": 1, "1": 0, "2": 0},
            compounds_evaluated=3,
            mode="whole",
        )
        with self.assertRaises(HTTPException) as raised:
            asyncio.run(main.ai_explain(request, _request()))
        self.assertEqual(raised.exception.status_code, 422)


if __name__ == "__main__":
    unittest.main()
