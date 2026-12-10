import { useNavigate } from "react-router-dom";
import { useFormContext } from "../../../context/FormContext.jsx";
import {
  EDUCATION,
  MultiGrid,
  OCCUPATIONS,
  Question,
  SingleGrid,
  StepFooter,
  StepHeader,
  asArray,
} from "../WizardParts.jsx";

export default function ScreenWork() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();

  return (
    <div>
      <StepHeader
        eyebrow="Work & study"
        title="What do you do?"
        description="Schemes for farmers, workers, artists and others are ranked higher when this matches. Pick up to 3, or skip."
      />

      <Question first>Occupation</Question>
      <MultiGrid
        options={OCCUPATIONS}
        values={asArray(formData.occupations)}
        onChange={(occupations) => updateForm({ occupations })}
        max={3}
      />

      {formData.student === "yes" && (
        <>
          <Question>Current level of study</Question>
          <SingleGrid
            options={EDUCATION}
            value={formData.educationLevel || ""}
            onChange={(educationLevel) => updateForm({ educationLevel })}
          />
        </>
      )}

      <StepFooter onContinue={() => navigate("/find-scheme/screen-income")} />
    </div>
  );
}
