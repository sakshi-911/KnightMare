import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FormPage from "../components/FormPage";
import { commoncontext } from "../contexts/commoncontext";
import { useSubmit } from "../hooks/useSubmit";
import { api } from "../utils/api";

const ChangeProfilePic = () => {
  const { user, setUser } = useContext(commoncontext);
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const { busy, error, submit } = useSubmit(async () => {
    const form = new FormData();
    form.append("image1", image);
    const { data } = await api.post("/auth/uploadProfilePic", form);
    setUser(data.user);
    toast.success("Profile picture updated.");
    navigate("/settings");
  });

  return (
    <FormPage title="Profile picture">
      <form onSubmit={submit} className="grid gap-6">
        <img src={preview || user.profilePicture} alt="Preview" className="size-40 rounded-full object-cover bg-raised" />
        <label className="btn has-focus-visible:outline-2 has-focus-visible:outline-moon">
          {image ? "Choose another image" : "Choose an image"}
          <input type="file" className="sr-only" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={(event) => setImage(event.target.files[0] || image)} />
        </label>
        {error && <p role="alert" className="text-bad">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={busy || !image}>{busy ? "Uploading" : "Save picture"}</button>
      </form>
    </FormPage>
  );
};

export default ChangeProfilePic;
