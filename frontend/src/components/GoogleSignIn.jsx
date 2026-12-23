import { useContext } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "react-toastify";
import { commoncontext } from "../contexts/commoncontext";
import { api, errorMessage } from "../utils/api";

const GoogleSignIn = ({ onDone }) => {
  const { signIn } = useContext(commoncontext);

  const handleSuccess = async ({ credential }) => {
    try {
      const { data } = await api.post("/auth/googlelogin", { token: credential });
      signIn(data);
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <div className="my-6 flex items-center gap-4 text-sm text-soft before:flex-1 before:h-px before:bg-line after:flex-1 after:h-px after:bg-line">or</div>
      <div className="flex justify-center min-h-11" style={{ colorScheme: "light" }}>
        <GoogleLogin
          onSuccess={handleSuccess}
          onError={() => toast.error("Google sign-in did not finish. Please try again.")}
          theme="filled_black" size="large" shape="rectangular" width={Math.min(320, window.innerWidth - 88)}
        />
      </div>
    </>
  );
};

export default GoogleSignIn;
