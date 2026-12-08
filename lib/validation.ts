export const topics = {
  sprzedaz: "Sprzedaż przedmiotu",
  zakup: "Zakup/udział w aukcji",
  aukcje: "Nadchodzące aukcje",
  ekspertyza: "Ekspertyza i dokumentacja",
  inne: "Inne",
};
export type Topic = keyof typeof topics;

export function getTopic(value: string | null): Topic | "" {
  return value && Object.hasOwn(topics,value) ? value as Topic : "";
}

export type Inquiry = {name:string; email:string; phone:string; topic:string; message:string; hp:string};
export type Errors = Partial<Record<keyof Inquiry,string>>;

export function validate(data: Inquiry) {
  const errors: Errors = {};
  if (data.name.length > 120 || /[\r\n]/.test(data.name)) errors.name = "Prosimy sprawdzić imię i nazwisko.";
  if (data.email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/u.test(data.email)) {
    errors.email = "Prosimy podać poprawny adres e-mail.";
  }
  if (data.phone.length > 40 || /[\r\n]/.test(data.phone)) errors.phone = "Prosimy sprawdzić numer telefonu.";
  if (!getTopic(data.topic)) errors.topic = "Prosimy wybrać temat.";
  if (data.message.length < 10 || data.message.length > 3000) {
    errors.message = "Prosimy uzupełnić wiadomość. Wymagana liczba znaków od 10 do 3000.";
  }
  if (data.hp) errors.hp = "Prosimy zostawić pole puste.";
  return errors;
}
