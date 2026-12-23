// The centred single-form layout shared by the account pages
const FormPage = ({ title, intro, children }) => (
  <div className="page flex-1 grid grid-cols-[minmax(0,1fr)] place-items-center">
    <div className="panel w-full max-w-md p-6 sm:p-9" style={{ animation: "rise .7s var(--ease-smooth)" }}>
      <h1 className="title-red !text-5xl">{title}</h1>
      {intro && <p className="mt-2 text-soft">{intro}</p>}
      <div className="mt-8">{children}</div>
    </div>
  </div>
);

export default FormPage;
