import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useFormContext } from "../../../context/FormContext.jsx";
import {
  INCOME_OPTIONS,
  Question,
  SingleGrid,
  StepFooter,
  StepHeader,
  YES_NO,
  countAnswers,
} from "../WizardParts.jsx";

export default function ScreenIncome() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();

  const [income, setIncome] = useState(formData.incomeRange || "");
  const [bpl, setBpl] = useState(formData.bpl || "");
  const [needMore, setNeedMore] = useState(false);

  const submit = () => {
    const answers = countAnswers({ ...formData, incomeRange: income, bpl });

    if (answers === 0) {
      setNeedMore(true);
      return;
    }

    updateForm({ incomeRange: income, bpl });
    navigate("/find-scheme/results");
  };

  return (
    <div>
      <StepHeader
        eyebrow="Income"
        title="One last eligibility signal"
        description="Some schemes have an income limit or are only for BPL families. If you are unsure, skip or choose “Not sure”."
      />

      <Question first>Approximate annual family income</Question>
      <SingleGrid options={INCOME_OPTIONS} value={income} onChange={setIncome} cols="sm:grid-cols-2" />

      <div className="my-7 h-px bg-slate-100" />

      <Question first>Does the family hold a BPL card?</Question>
      <SingleGrid options={YES_NO} value={bpl} onChange={setBpl} cols="sm:grid-cols-3" />

      {needMore && (
        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          You haven’t answered anything yet. Please answer at least one question so we can find schemes for you.
          <button
            type="button"
            onClick={() => navigate("/find-scheme")}
            className="ml-2 font-bold underline"
          >
            Go to the first question
          </button>
        </div>
      )}

      <StepFooter onContinue={submit} continueLabel="Find my schemes ✨" />
    </div>
  );
}
