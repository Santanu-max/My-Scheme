import { createContext, useContext, useState } from "react";

const FormContext = createContext();

export function FormProvider({ children }) {
  const [formData, setFormData] = useState(() => {
    const saved = localStorage.getItem("findSchemeData");
    return saved ? JSON.parse(saved) : {};
  });

  const updateForm = (data) => {
    setFormData((prev) => {
      const updated = { ...prev, ...data };
      localStorage.setItem("findSchemeData", JSON.stringify(updated));
      return updated;
    });
  };

  const resetForm = () => {
    localStorage.removeItem("findSchemeData");
    setFormData({});
  };

  return (
    <FormContext.Provider value={{ formData, updateForm, resetForm }}>
      {children}
    </FormContext.Provider>
  );
}

export const useFormContext = () => useContext(FormContext);