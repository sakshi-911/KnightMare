import { Link } from "react-router-dom";
import FormPage from "../components/FormPage";

const NotFound = () => (
  <FormPage title="Page not found" intro="That address doesn't lead anywhere.">
    <Link to="/" className="btn btn-primary">Go home</Link>
  </FormPage>
);

export default NotFound;
