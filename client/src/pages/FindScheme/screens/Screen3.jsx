import { useNavigate } from "react-router-dom";
import { useFormContext } from "../../../context/FormContext.jsx";
import {
  CATEGORIES,
  MultiGrid,
  NEEDS,
  Question,
  StepFooter,
  StepHeader,
  asArray,
} from "../WizardParts.jsx";

export default function Screen3() {
  const navigate = useNavigate();
  const { formData, updateForm } = useFormContext();

  return (
    <div>
      <StepHeader
        eyebrow="Your need"
        title="What kind of support are you looking for?"
        description="Pick up to 3 categories. You can skip this to see every scheme that fits the rest of your answers."
      />

      <Question first>Categories</Question>
      <MultiGrid
        options={CATEGORIES}
        values={asArray(formData.category)}
        onChange={(category) => updateForm({ category })}
        max={3}
      />

      <Question hint="(optional)">What exactly do you need?</Question>
      <MultiGrid
        options={NEEDS}
        values={asArray(formData.needs)}
        onChange={(needs) => updateForm({ needs })}
        max={3}
        cols="sm:grid-cols-2"
      />

      <StepFooter onContinue={() => navigate("/find-scheme/screen-4")} />
    </div>
  );
}
