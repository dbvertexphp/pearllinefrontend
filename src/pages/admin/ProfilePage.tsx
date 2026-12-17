import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, EyeOff, KeyRound, User } from "lucide-react";
import { useAdminUser } from "../../hooks/useAdminUser";
import {
  changeAdminPassword,
  fetchAdminProfile,
  updateAdminProfile,
} from "../../lib/api";
import ProfilePhotoUploader, {
  type PhotoStatus,
} from "../../components/admin/ProfilePhotoUploader";

type ProfileTab = "profile" | "password";

export default function UserProfileStandalonePage() {
  const admin = useAdminUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab: ProfileTab =
    searchParams.get("tab") === "password" ? "password" : "profile";

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  // Profile fields
  const [name, setName] = useState<string>(admin?.name || "Admin");
  const [email, setEmail] = useState<string>(admin?.email || "admin@gmail.com");
  const [mobile, setMobile] = useState<string>(admin?.mobile || "");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Change password fields
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [showCurrent, setShowCurrent] = useState<boolean>(false);
  const [showNew, setShowNew] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [changingPassword, setChangingPassword] = useState<boolean>(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    setActiveTab(tabParam === "password" ? "password" : "profile");
  }, [searchParams]);

  useEffect(() => {
    document.title = "User Profile | Pearlline Dental Studio";
    fetchAdminProfile().catch(() => {
      // ignore if offline
    });
  }, []);

  useEffect(() => {
    if (admin && !isEditing) {
      setName(admin.name || "Admin");
      setEmail(admin.email || "admin@gmail.com");
      setMobile(admin.mobile || "");
    }
  }, [admin, isEditing]);

  const displayName = name || admin?.name || "Admin";
  const displayEmail = email || admin?.email || "admin@gmail.com";
  const displayMobile = mobile || admin?.mobile || "";

  const handlePhotoStatus = (status: PhotoStatus) => {
    setStatusMsg(status);
  };

  function switchTab(tab: ProfileTab) {
    setActiveTab(tab);
    setStatusMsg(null);
    setPasswordMsg(null);
    if (tab === "password") {
      setSearchParams({ tab: "password" });
    } else {
      setSearchParams({});
    }
  }

  async function handleSaveProfile() {
    setStatusMsg(null);
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.trim();

    if (!cleanName) {
      setStatusMsg({ type: "error", text: "Name is required." });
      return;
    }
    if (!cleanEmail || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      setStatusMsg({ type: "error", text: "Please enter a valid email." });
      return;
    }
    if (!cleanMobile) {
      setStatusMsg({ type: "error", text: "Phone number is required." });
      return;
    }

    setSaving(true);
    try {
      const updated = await updateAdminProfile({
        name: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
      });

      setName(updated.name || cleanName);
      setEmail(updated.email || cleanEmail);
      setMobile(updated.mobile || cleanMobile);
      setStatusMsg({
        type: "success",
        text: "Profile updated successfully.",
      });
      setIsEditing(false);
    } catch (err) {
      setStatusMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Could not update profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentPassword.trim()) {
      setPasswordMsg({
        type: "error",
        text: "Current password is required.",
      });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMsg({
        type: "error",
        text: "New password must be at least 6 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    setChangingPassword(true);
    try {
      const res = await changeAdminPassword(
        currentPassword,
        newPassword,
        confirmPassword,
      );
      setPasswordMsg({
        type: "success",
        text: res.message || "Password changed successfully.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordMsg({
        type: "error",
        text:
          err instanceof Error ? err.message : "Could not change password.",
      });
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#eef2f5] px-4 py-4 font-sans text-slate-800 sm:px-5">
      <div className="mx-auto max-w-3xl border-t-[2.5px] border-[#2b8cbe] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        {/* Top Profile Header */}
        <div className="flex flex-col items-center justify-center border-b border-slate-200 px-5 py-6 text-center">
          <div className="[&_span.absolute.-inset-1]:hidden [&_span.absolute.-bottom-0\.5]:hidden">
            <ProfilePhotoUploader
              name={displayName}
              image={admin?.profileImage}
              onStatus={handlePhotoStatus}
            />
          </div>

          <h2 className="mt-2.5 text-[16px] font-medium text-slate-800">
            {displayName}
          </h2>
          <p className="mt-0.5 text-[12px] text-slate-400">Admin</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 px-5">
          <button
            type="button"
            onClick={() => switchTab("profile")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[13px] font-medium transition-colors ${
              activeTab === "profile" ?
                "border-[#2b8cbe] text-[#2b8cbe]"
              : "border-transparent text-slate-500 hover:text-slate-800"
            }`}>
            <User className="size-4" />
            <span>Profile Details</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab("password")}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[13px] font-medium transition-colors ${
              activeTab === "password" ?
                "border-[#2b8cbe] text-[#2b8cbe]"
              : "border-transparent text-slate-500 hover:text-slate-800"
            }`}>
            <KeyRound className="size-4" />
            <span>Change Password</span>
          </button>
        </div>

        {/* TAB 1: PROFILE DETAILS */}
        {activeTab === "profile" && (
          <div className="px-5 py-5">
            {statusMsg && (
              <div
                className={`mb-4 rounded-xs px-3 py-2 text-[12.5px] font-medium ${
                  statusMsg.type === "success" ?
                    "border border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border border-rose-200 bg-rose-50 text-rose-700"
                }`}>
                {statusMsg.text}
              </div>
            )}

            <div className="divide-y divide-slate-200 border-b border-slate-200 text-[13px]">
              <div className="flex items-center justify-between gap-4 py-3">
                <span className="font-semibold text-slate-800">Name</span>
                {isEditing ?
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter name"
                    className="w-64 rounded-xs border border-slate-300 px-2.5 py-1.5 text-right text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                : <span className="text-[#2b8cbe]">{displayName}</span>}
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <span className="font-semibold text-slate-800">Email</span>
                {isEditing ?
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email"
                    className="w-64 rounded-xs border border-slate-300 px-2.5 py-1.5 text-right text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                : <span className="text-[#2b8cbe]">{displayEmail}</span>}
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <span className="font-semibold text-slate-800">Phone</span>
                {isEditing ?
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-64 rounded-xs border border-slate-300 px-2.5 py-1.5 text-right text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                : <span className="text-slate-700">
                    {displayMobile || "Not set"}
                  </span>
                }
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2">
              {isEditing ?
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveProfile}
                    className="rounded-xs bg-[#2b8cbe] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2276a3] disabled:opacity-60">
                    {saving ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                      setName(admin?.name || "Admin");
                      setEmail(admin?.email || "admin@gmail.com");
                      setMobile(admin?.mobile || "");
                      setStatusMsg(null);
                      setIsEditing(false);
                    }}
                    className="rounded-xs border border-slate-300 bg-white px-4 py-1.5 text-[13px] font-normal text-slate-700 hover:bg-slate-50">
                    Cancel
                  </button>
                </>
              : <button
                  type="button"
                  onClick={() => {
                    setStatusMsg(null);
                    setIsEditing(true);
                  }}
                  className="rounded-xs bg-[#2b8cbe] px-4 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-[#2276a3]">
                  Edit Profile
                </button>
              }
            </div>
          </div>
        )}

        {/* TAB 2: CHANGE PASSWORD */}
        {activeTab === "password" && (
          <form onSubmit={handleChangePassword} className="px-5 py-5">
            {passwordMsg && (
              <div
                className={`mb-4 rounded-xs px-3 py-2 text-[12.5px] font-medium ${
                  passwordMsg.type === "success" ?
                    "border border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border border-rose-200 bg-rose-50 text-rose-700"
                }`}>
                {passwordMsg.text}
              </div>
            )}

            <div className="space-y-4 text-[13px]">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1.5 block font-semibold text-slate-700">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full rounded-xs border border-slate-300 px-3 py-2 pr-10 text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showCurrent ?
                      <EyeOff className="size-4" />
                    : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1.5 block font-semibold text-slate-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password (min 6 characters)"
                    className="w-full rounded-xs border border-slate-300 px-3 py-2 pr-10 text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showNew ?
                      <EyeOff className="size-4" />
                    : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1.5 block font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xs border border-slate-300 px-3 py-2 pr-10 text-slate-800 focus:border-[#2b8cbe] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showConfirm ?
                      <EyeOff className="size-4" />
                    : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-xs bg-[#2b8cbe] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#2276a3] disabled:opacity-60">
                {changingPassword ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
