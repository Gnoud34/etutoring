"use client"; // Thêm dòng này để đánh dấu component phía client

import { useState } from "react";
import { supabase } from "@/utils/supabaseClient";

export default function OTPLogin() {
  // Đổi thành export default
  const [email, setEmail] = useState("");
  const [otp, setOTP] = useState("");
  const [step, setStep] = useState<"email" | "verify">("email");
  const [message, setMessage] = useState("");

  const sendOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false, // Chỉ cho phép user đã tồn tại
        },
      });

      if (error) throw error;

      setStep("verify");
      setMessage("Kiểm tra email để lấy mã OTP");
    } catch (error: any) {
      setMessage(error.message || "Đã có lỗi xảy ra");
      console.error(error);
    }
  };

  const verifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "email",
      });

      if (error) throw error;

      // Chuyển hướng sau khi xác thực thành công
      window.location.href = "/dashboard";
    } catch (error: any) {
      setMessage(error.message || "Xác thực không thành công");
      console.error(error);
    }
  };

  return (
    <div>
      {step === "email" ? (
        <form onSubmit={sendOTP}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email"
            required
          />
          <button type="submit">Gửi Mã OTP</button>
        </form>
      ) : (
        <form onSubmit={verifyOTP}>
          <input
            type="text"
            value={otp}
            onChange={(e) => setOTP(e.target.value)}
            placeholder="Nhập mã OTP"
            required
          />
          <button type="submit">Xác Thực</button>
        </form>
      )}
      {message && <p>{message}</p>}
    </div>
  );
}
