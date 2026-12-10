import { useNavigate } from "react-router-dom";
import { useFormContext } from "../../../context/FormContext.jsx";
import {
  APPLYING_AS,
  Question,
  SingleGrid,
  StepFooter,
  StepHeader,
  YES_NO,
} from "../WizardParts.jsx";

export default function Screen4() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();

  const next = () => {
    // the older wizard saved "beneficiaryType"; the new answer replaces it
    updateForm({ beneficiaryType: "" });
    navigate("/find-scheme/screen-background");
  };

  return (
    <div>
      <StepHeader
        eyebrow="Eligibility"
        title="Tell us a little more"
        description="These answers help remove schemes you cannot use. Nothing here is a final eligibility decision."
      />

      <Question first>Who is applying?</Question>
      <SingleGrid
        options={APPLYING_AS}
        value={formData.applyingAs || ""}
        onChange={(applyingAs) => updateForm({ applyingAs })}
      />

      <div className="my-7 h-px bg-slate-100" />

      <Question first>Is the person a student?</Question>
      <SingleGrid
        options={YES_NO}
        value={formData.student || ""}
        onChange={(student) => updateForm({ student })}
        cols="sm:grid-cols-3"
      />

      <Question>Is disability-related support needed?</Question>
      <SingleGrid
        options={YES_NO}
        value={formData.disability || ""}
        onChange={(disability) => updateForm({ disability })}
        cols="sm:grid-cols-3"
      />

      <StepFooter onContinue={next} />
    </div>
  );
}
