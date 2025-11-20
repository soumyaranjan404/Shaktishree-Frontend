import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  TextField,
  Button,
  InputAdornment,
  IconButton,
  CircularProgress,
} from "@mui/material";
import { FaUser, FaQuestionCircle } from "react-icons/fa";
import shape1 from "../../assets/shape2.jpeg";
import loghandShape from "../../assets/loghandShape.png";
import "./Login.css";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchCaptcha, loginUser } from "../../redux/slices/authSlice";
import { encryptPayload } from "../../crypto/encryption";
import {
  MdVisibility,
  MdVisibilityOff,
  MdLock,
  MdOutlineRefresh,
} from "react-icons/md";
import OtpModal from "./OtpModal";
import { toast } from "react-toastify";
import Header from "../cms/LandingComponent/header/Header";

// Yup validation schema
const validationSchema = yup.object().shape({
  username: yup
    .string()
    .required("Username is required")
    .min(3, "Username must be at least 3 characters")
    .matches(/^\S*$/, "Username must not contain spaces")
    .max(40, "Username must not exceed 20 characters"),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters")
    .max(15, "Password must not exceed 15 characters")
    .matches(/^\S*$/, "Password must not contain spaces"),
  captcha: yup
    .string()
    .required("Captcha is required")
    .matches(/^\d+$/, "Captcha must contain only numbers"),
});

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);

  const { loading, captchaImage, captchaToken, token } = useSelector(
    (state) => state.auth
  );
  const [captchaRefreshKey, setCaptchaRefreshKey] = useState(Date.now());

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
    reset,
    setValue,
  } = useForm({
    resolver: yupResolver(validationSchema),
    mode: "onChange",
    defaultValues: {
      username: "",
      password: "",
      captcha: "",
    },
  });

  useEffect(() => {
    dispatch(fetchCaptcha());
  }, [dispatch]);

  useEffect(() => {
    if (token) {
      navigate("/home", { replace: true });
    }
  }, [token, navigate]);

  const handleRefreshCaptcha = () => {
    dispatch(fetchCaptcha());
    setCaptchaRefreshKey(Date.now());
    setValue("captcha", "");
  };

  const onSubmit = async (data) => {
    const formData = {
      userName: data.username,
      password: data.password,
      isOtp: false,
      captcha: data.captcha,
      captchaToken: captchaToken,
    };

    const payload = encryptPayload(formData);

    try {
      const response = await dispatch(loginUser(payload)).unwrap();

      if (response && response.outcome === false) {
        const errorMsg = response.message || response.error || "Login failed";
        toast.error(errorMsg);

        handleRefreshCaptcha();
        reset({ username: "", password: "", captcha: "" });
      } else if (response && response.outcome === true) {
        reset({ username: "", password: "", captcha: "" });
        navigate("/home", { replace: true });
      }
    } catch (error) {
      const errorMsg =
        typeof error === "string"
          ? error
          : error?.message || error?.error || "Login failed";

      toast.error(errorMsg);
      handleRefreshCaptcha();
      reset({ username: "", password: "", captcha: "" });
    }
  };

  const handleUsernameInput = (e, onChange) => {
    const value = e.target.value.replace(/\s/g, "");
    onChange(value);
  };

  const handlePasswordInput = (e, onChange) => {
    const value = e.target.value.replace(/\s/g, "");
    onChange(value);
  };

  const handleCaptchaInput = (e, onChange) => {
    const value = e.target.value.replace(/[^\d]/g, "");
    onChange(value);
  };

  return (
    <div className="login_page h-screen bg-white overflow-hidden relative">
      {/* ✅ Background image ::before is handled in CSS */}

      {/* Optional floating hand shape (kept but commented) */}
      {/* <div className="hand_shape">
        <img src={loghandShape} alt="" className="img-fluid" />
      </div> */}

      {/* coloured overlay with texture (kept) */}
      <span
        className="fxt-shape fxt-animation-active"
        style={{
          height: "100%",
          backgroundColor: "rgb(130 150 200)",
          backgroundImage: `url(${shape1})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundBlendMode: "multiply",
          backgroundPosition: "center",
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          zIndex: 1,
          pointerEvents: "none",
          filter: "blur(2px)",    
          opacity: 0.9, 
        }}
      ></span>

      {/* Header (kept) */}
      <div className="container mx-auto relative z-10">
        <Header />
      </div>

      {/* Centered login card */}
      <div className="container mx-auto px-4 md:px-10 lg:px-20 relative z-10">
        <div className="flex justify-center mt-6 md:mt-10">
          <div className="login_content_single bg_add rounded-3xl shadow-2xl border border-white/40">
            <div className="form_box_single mx-auto text-center">
              <div className="login_form">
                <div className="mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">
                    Login to Shaktishree
                  </h2>
                </div>

                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="flex flex-col gap-4 items-center"
                >
                  {/* Username Field */}
                  <Controller
                    name="username"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <TextField
                        label="User Name"
                        variant="outlined"
                        size="small"
                        value={value}
                        onChange={(e) => handleUsernameInput(e, onChange)}
                        error={!!errors.username}
                        helperText={errors.username?.message}
                        sx={{
                          width: 350,
                          "& .MuiOutlinedInput-root": { height: 44 },
                          "& .MuiInputLabel-root": { fontSize: "14px" },
                          "& .MuiFormHelperText-root": { fontSize: "12px" },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <FaUser />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />

                  {/* Password Field */}
                  <Controller
                    name="password"
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <TextField
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        variant="outlined"
                        size="small"
                        value={value}
                        onChange={(e) => handlePasswordInput(e, onChange)}
                        inputProps={{ maxLength: 15 }}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                        sx={{
                          width: 350,
                          "& .MuiOutlinedInput-root": { height: 44 },
                          "& .MuiInputLabel-root": { fontSize: "14px" },
                          "& .MuiFormHelperText-root": { fontSize: "12px" },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <MdLock className="text-primary" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => setShowPassword(!showPassword)}
                                edge="end"
                                size="small"
                              >
                                {showPassword ? (
                                  <MdVisibilityOff />
                                ) : (
                                  <MdVisibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />

                  {/* Captcha Field */}
                  <div className="flex items-center gap-2 w-[350px]">
                    <div className="flex-1">
                      <Controller
                        name="captcha"
                        control={control}
                        render={({ field: { onChange, value } }) => (
                          <TextField
                            label="Enter Captcha"
                            variant="outlined"
                            size="small"
                            value={value}
                            onChange={(e) => handleCaptchaInput(e, onChange)}
                            error={!!errors.captcha}
                            helperText={errors.captcha?.message}
                            sx={{
                              width: "100%",
                              "& .MuiOutlinedInput-root": { height: 44 },
                              "& .MuiInputLabel-root": { fontSize: "14px" },
                              "& .MuiFormHelperText-root": { fontSize: "12px" },
                            }}
                            inputProps={{
                              minLength: 1,
                              pattern: "[0-9]*",
                              inputMode: "numeric",
                            }}
                          />
                        )}
                      />
                    </div>

                    <img
                      key={captchaRefreshKey}
                      src={captchaImage?.replace(
                        /(data:image\/png;base64,)+/,
                        "data:image/png;base64,"
                      )}
                      alt="Captcha"
                      className="h-11 w-auto border rounded-md bg-slate-50 captcha-img"
                    />

                    <button
                      onClick={handleRefreshCaptcha}
                      type="button"
                      className="text-base p-1.5 hover:bg-slate-100 rounded-md h-11 w-9 flex items-center justify-center border border-slate-200"
                      title="Refresh Captcha"
                    >
                      <MdOutlineRefresh />
                    </button>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    disabled={loading}
                    title={!isValid ? "Please complete all fields correctly" : ""}
                    sx={{
                      width: 350,
                      height: 44,
                      mt: 2,
                      borderRadius: "999px",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "14px",
                      backgroundColor: "primary.main",
                      boxShadow:
                        "0 10px 25px rgba(37, 99, 235, 0.35), 0 4px 6px rgba(37, 99, 235, 0.25)",
                      "&:hover": {
                        boxShadow:
                          "0 14px 32px rgba(37, 99, 235, 0.45), 0 6px 10px rgba(37, 99, 235, 0.32)",
                      },
                      "&.Mui-disabled": {
                        backgroundColor: "primary.main",
                        color: "white",
                        opacity: 0.6,
                      },
                    }}
                  >
                    {loading ? (
                      <div className="login-loader">
                        <CircularProgress size={20} sx={{ color: "white" }} />
                      </div>
                    ) : (
                      "LOGIN"
                    )}
                  </Button>

                  <div className="flex justify-between items-center w-[350px] mt-1 text-xs">
                    <span className="text-slate-500"></span>
                    <Button
                      onClick={() => setShowOtpModal(true)}
                      size="small"
                      sx={{
                        color: "primary.main",
                        fontWeight: "bold",
                        textTransform: "none",
                        fontSize: "12px",
                        padding: 0,
                        minWidth: 0,
                      }}
                      startIcon={<FaQuestionCircle size={12} />}
                    >
                      Forgot Password?
                    </Button>
                  </div>

                  <OtpModal
                    show={showOtpModal}
                    handleClose={() => setShowOtpModal(false)}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
