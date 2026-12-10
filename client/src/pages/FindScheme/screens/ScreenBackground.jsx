import { useNavigate } from "react-router-dom";
import { useFormContext } from "../../../context/FormContext.jsx";
import {
  CASTE,
  MARITAL,
  Question,
  SingleGrid,
  StepFooter,
  StepHeader,
  YES_NO,
} from "../WizardParts.jsx";

export default function ScreenBackground() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();

  return (
    <div>
      <StepHeader
        eyebrow="Background"
        title="A few details that decide eligibility"
        description="Many schemes are written for one community or situation. Answering helps us hide schemes meant for others. Every question is optional."
      />

      <Question first>Social category</Question>
      <SingleGrid
        options={CASTE}
        value={formData.caste || ""}
        onChange={(caste) => updateForm({ caste })}
      />

      <Question>Do you belong to a notified minority community?</Question>
      <SingleGrid
        options={YES_NO}
        value={formData.minority || ""}
        onChange={(minority) => updateForm({ minority })}
        cols="sm:grid-cols-3"
      />

      <Question>Marital status</Question>
      <SingleGrid
        options={MARITAL}
        value={formData.maritalStatus || ""}
        onChange={(maritalStatus) => updateForm({ maritalStatus })}
      />

      <StepFooter onContinue={() => navigate("/find-scheme/screen-work")} />
    </div>
  );
}
