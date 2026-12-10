import SingleChoiceScreen from "../../../Components/SingleChoiceScreen.jsx";

const YES_NO = [
  { value: "yes", label: "Yes", description: "I am currently studying" },
  { value: "no", label: "No", description: "I am not currently a student" },
];

function Screen5() {
  return (
    <SingleChoiceScreen
      field="student"
      question="Are you currently a student?"
      options={YES_NO}
      nextRoute="/find-scheme/screen-income"
    />
  );
}

export default Screen5;
