"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LuLoaderCircle, LuMail, LuPhone, LuSave, LuUpload } from "react-icons/lu"
import { toast } from "sonner";
import { apiFetch, uploadImage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { DashboardLoading, ErrorState, PageHeader } from "@/components/dashboard/Shared";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const EMPTY_FORM = {
  name: "",
  image: null,
  phone: "",
  location: "",
  bio: "",
  businessName: "",
  partnerName: "",
  weddingDate: "",
  weddingLocation: "",
  notifyEmail: true,
  notifyReminders: true,
};

export default function ProfileSettings({ role }) {
  const fileRef = useRef(null);
  const [email, setEmail] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/api/auth/me");
      const user = data.user;
      setEmail(user.email || "");
      setForm({
        name: user.name || "",
        image: user.image || null,
        phone: user.phone || "",
        location: user.location || "",
        bio: user.bio || "",
        businessName: user.businessName || "",
        partnerName: user.partnerName || "",
        weddingDate: user.weddingDate || "",
        weddingLocation: user.weddingLocation || "",
        notifyEmail: user.notifyEmail !== false,
        notifyReminders: user.notifyReminders !== false,
      });
    } catch (err) {
      setError(err.message || "Could not load your profile");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setField = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file, { maxMB: 2 });
      setField("image", url);
      toast.success("Profile photo uploaded");
    } catch (err) {
      toast.error(err.message || "Photo upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    if (form.name.trim().length < 2) {
      toast.error("Please enter your full name");
      return;
    }
    if (form.bio.length > 1500) {
      toast.error("Bio must be 1500 characters or fewer");
      return;
    }

    const payload = {
      name: form.name.trim(),
      image: form.image || null,
      phone: form.phone.trim(),
      location: form.location.trim(),
      bio: form.bio.trim(),
      notifyEmail: Boolean(form.notifyEmail),
      notifyReminders: Boolean(form.notifyReminders),
    };
    if (role === "vendor") payload.businessName = form.businessName.trim();
    if (role === "customer") {
      payload.partnerName = form.partnerName.trim();
      payload.weddingDate = form.weddingDate || "";
      payload.weddingLocation = form.weddingLocation.trim();
    }

    setSaving(true);
    try {
      const data = await apiFetch("/api/users/profile", { method: "PATCH", body: payload });
      setForm((current) => ({
        ...current,
        name: data.user.name || "",
        image: data.user.image || null,
        phone: data.user.phone || "",
        location: data.user.location || "",
        bio: data.user.bio || "",
        businessName: data.user.businessName || "",
        partnerName: data.user.partnerName || "",
        weddingDate: data.user.weddingDate || "",
        weddingLocation: data.user.weddingLocation || "",
        notifyEmail: data.user.notifyEmail !== false,
        notifyReminders: data.user.notifyReminders !== false,
      }));
      try {
        await authClient.updateUser({ name: data.user.name, image: data.user.image || undefined });
      } catch {
        // Session refresh is best-effort; the profile is already saved.
      }
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLoading label="Loading profile settings..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile Settings"
        description="Update your personal details, public profile information, and notification preferences."
      />

      <div className="grid items-start gap-5 lg:grid-cols-[280px_1fr]">
        <aside className="rounded-xl border bg-card p-5">
          <div className="flex flex-col items-center text-center">
            <UserAvatar
              name={role === "vendor" ? form.businessName || form.name : form.name}
              image={form.image}
              className="size-24"
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleImageChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {uploading ? (
                <LuLoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <LuUpload className="size-3.5" />
              )}
              {uploading ? "Uploading..." : "Change Photo"}
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">JPG, PNG or WEBP up to 2MB</p>
          </div>

          <div className="mt-5 space-y-3 border-t pt-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Account Type</p>
              <p className="mt-0.5 font-medium capitalize">{role}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Email Address</p>
              <p className="mt-0.5 break-all font-medium">{email}</p>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your email and account role cannot be changed from profile settings.
            </p>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Personal Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="profile-name">Full Name</Label>
                <Input
                  id="profile-name"
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="Your full name"
                  className="h-10"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-email">Email Address</Label>
                <div className="relative">
                  <LuMail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-email"
                    value={email}
                    disabled
                    className="h-10 bg-muted pl-9 disabled:opacity-80"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">Phone Number</Label>
                <div className="relative">
                  <LuPhone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="profile-phone"
                    value={form.phone}
                    onChange={(event) => setField("phone", event.target.value)}
                    placeholder="+880 1712-345678"
                    className="h-10 pl-9"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profile-location">Location</Label>
                <Input
                  id="profile-location"
                  value={form.location}
                  onChange={(event) => setField("location", event.target.value)}
                  placeholder="e.g. Dhaka, Bangladesh"
                  className="h-10"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="profile-bio">Bio</Label>
                <Textarea
                  id="profile-bio"
                  value={form.bio}
                  onChange={(event) => setField("bio", event.target.value)}
                  placeholder="Tell couples or vendors a little about yourself."
                  rows={4}
                  maxLength={1500}
                />
                <p className="text-right text-xs text-muted-foreground">{form.bio.length}/1500</p>
              </div>
            </div>
          </section>

          {role === "vendor" && (
            <section className="rounded-xl border bg-card p-5">
              <h2 className="font-serif text-xl font-semibold">Business Information</h2>
              <div className="mt-4 space-y-1.5">
                <Label htmlFor="profile-business">Business Name</Label>
                <Input
                  id="profile-business"
                  value={form.businessName}
                  onChange={(event) => setField("businessName", event.target.value)}
                  placeholder="e.g. Dhaka Wedding Studio"
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Shown to couples on your public services and booking requests.
                </p>
              </div>
            </section>
          )}

          {role === "customer" && (
            <section className="rounded-xl border bg-card p-5">
              <h2 className="font-serif text-xl font-semibold">Wedding Details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="profile-partner">Partner Name</Label>
                  <Input
                    id="profile-partner"
                    value={form.partnerName}
                    onChange={(event) => setField("partnerName", event.target.value)}
                    placeholder="Your partner's name"
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="profile-wedding-date">Wedding Date</Label>
                  <Input
                    id="profile-wedding-date"
                    type="date"
                    value={form.weddingDate ? String(form.weddingDate).slice(0, 10) : ""}
                    onChange={(event) => setField("weddingDate", event.target.value)}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="profile-wedding-location">Wedding Location</Label>
                  <Input
                    id="profile-wedding-location"
                    value={form.weddingLocation}
                    onChange={(event) => setField("weddingLocation", event.target.value)}
                    placeholder="e.g. Cox's Bazar, Chattogram"
                    className="h-10"
                  />
                </div>
              </div>
            </section>
          )}

          <section className="rounded-xl border bg-card p-5">
            <h2 className="font-serif text-xl font-semibold">Notification Preferences</h2>
            <div className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-3.5">
                <span>
                  <span className="block text-sm font-medium">Email Notifications</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Receive email updates about booking requests and account activity.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={form.notifyEmail}
                  onChange={(event) => setField("notifyEmail", event.target.checked)}
                  className="size-4 accent-[#722f45]"
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-3.5">
                <span>
                  <span className="block text-sm font-medium">Booking Reminders</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    Get reminded about upcoming wedding dates and pending replies.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={form.notifyReminders}
                  onChange={(event) => setField("notifyReminders", event.target.checked)}
                  className="size-4 accent-[#722f45]"
                />
              </label>
            </div>
          </section>

          <div className="flex justify-end">
            <Button type="submit" disabled={saving || uploading} className="h-10 px-5">
              {saving ? (
                <>
                  <LuLoaderCircle className="size-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <LuSave className="size-4" /> Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
