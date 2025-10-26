import React, { useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import Card from "../reusableComponents/Card";
import apiService from "../services/api";

const SettingsPage = () => {
  const [profileData, setProfileData] = useState({
    fullName: "",
    email: ""
  });

  const [notifications, setNotifications] = useState({
    featureAnnouncements: true,
    weeklySummary: false
  });

  const [units, setUnits] = useState({
    weight: "kg",
    height: "cm"
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiService.getSettings();
        setProfileData({
          fullName: data.username || "",
          email: data.email || "",
        });
        if (data.settings?.notifications) setNotifications(data.settings.notifications);
        if (data.settings?.units) setUnits(data.settings.units);
      } catch (e) {
        // Not logged in or error
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      await apiService.updateProfile({ fullName: profileData.fullName, email: profileData.email });
      toast.success("Profile updated successfully!");
    } catch (e) {
      toast.error(e.message || "Failed to update profile");
    }
  };

  const handleNotificationChange = async (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    try {
      await apiService.updatePreferences({ notifications: updated, units });
      toast.success(`Notification preference updated!`);
    } catch (e) {
      toast.error(e.message || "Failed to update preferences");
    }
  };

  const handleUnitChange = async (type, value) => {
    const updated = { ...units, [type]: value };
    setUnits(updated);
    try {
      await apiService.updatePreferences({ notifications, units: updated });
      toast.success(`Unit preference updated to ${value}!`);
    } catch (e) {
      toast.error(e.message || "Failed to update preferences");
    }
  };

  const handleChangePassword = () => {
    toast.success("Password change email sent!");
  };

  const handleDeleteAccount = async () => {
    if (window.confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      try {
        await apiService.deleteAccount();
        apiService.logout();
        toast.success("Account deleted");
        window.location.href = "/";
      } catch (e) {
        toast.error(e.message || "Failed to delete account");
      }
    }
  };

  if (loading) {
    return <div className="text-gray-600">Loading settings...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card title="Account Information">
        <form className="space-y-6" onSubmit={handleProfileUpdate}>
          <div>
            <label
              htmlFor="fullName"
              className="block font-bold mb-2 text-gray-800"
            >
              Full Name
            </label>
            <input
              type="text"
              id="fullName"
              value={profileData.fullName}
              onChange={(e) => setProfileData(prev => ({ ...prev, fullName: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg text-base box-border focus:outline-none focus:ring-2 focus:ring-[#3A6A3B] focus:border-transparent"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block font-bold mb-2 text-gray-800"
            >
              Email Address
            </label>
            <input
              type="email"
              id="email"
              value={profileData.email}
              onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full p-3 border border-gray-300 rounded-lg text-base box-border focus:outline-none focus:ring-2 focus:ring-[#3A6A3B] focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#4A7C4B] text-white border-none px-6 py-3 font-bold rounded-lg cursor-pointer transition-colors duration-300 hover:bg-[#3A6A3B]"
          >
            Update Profile
          </button>
        </form>
      </Card>

      <Card title="Notification Preferences">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-gray-800">New Feature Announcements</span>
            <label className="relative inline-block w-15 h-8">
              <input
                type="checkbox"
                checked={notifications.featureAnnouncements}
                onChange={() => handleNotificationChange('featureAnnouncements')}
                className="opacity-0 w-0 h-0 peer"
              />
              <span className="absolute cursor-pointer top-0 left-0 right-0 bottom-0 bg-gray-300 transition-all duration-300 rounded-full peer-checked:bg-[#3A6A3B] before:absolute before:content-[''] before:h-6 before:w-6 before:left-1 before:bottom-1 before:bg-white before:transition-all before:duration-300 before:rounded-full peer-checked:before:translate-x-7"></span>
            </label>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-800">Weekly Activity Summary</span>
            <label className="relative inline-block w-15 h-8">
              <input 
                type="checkbox" 
                checked={notifications.weeklySummary}
                onChange={() => handleNotificationChange('weeklySummary')}
                className="opacity-0 w-0 h-0 peer" 
              />
              <span className="absolute cursor-pointer top-0 left-0 right-0 bottom-0 bg-gray-300 transition-all duration-300 rounded-full peer-checked:bg-[#3A6A3B] before:absolute before:content-[''] before:h-6 before:w-6 before:left-1 before:bottom-1 before:bg-white before:transition-all before:duration-300 before:rounded-full peer-checked:before:translate-x-7"></span>
            </label>
          </div>
        </div>
      </Card>

      <Card title="Unit Measurements">
        <div className="space-y-6">
          <div>
            <label className="block font-bold mb-2 text-gray-800">Weight</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="weight"
                  value="kg"
                  checked={units.weight === "kg"}
                  onChange={() => handleUnitChange('weight', 'kg')}
                  className="text-[#3A6A3B] focus:ring-[#3A6A3B]"
                />
                <span>Kilograms (Kg)</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="weight"
                  value="lbs"
                  checked={units.weight === "lbs"}
                  onChange={() => handleUnitChange('weight', 'lbs')}
                  className="text-[#3A6A3B] focus:ring-[#3A6A3B]"
                />
                <span>Pounds (Lbs)</span>
              </label>
            </div>
          </div>
          <div>
            <label className="block font-bold mb-2 text-gray-800">Height</label>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="height"
                  value="cm"
                  checked={units.height === "cm"}
                  onChange={() => handleUnitChange('height', 'cm')}
                  className="text-[#3A6A3B] focus:ring-[#3A6A3B]"
                />
                <span>Centimeters (cm)</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="height"
                  value="in"
                  checked={units.height === "in"}
                  onChange={() => handleUnitChange('height', 'in')}
                  className="text-[#3A6A3B] focus:ring-[#3A6A3B]"
                />
                <span>Inches (in)</span>
              </label>
            </div>
          </div>
        </div>
      </Card>

      <Card title="Account Actions">
        <div className="space-y-4">
          <button 
            onClick={handleChangePassword}
            className="w-full bg-transparent text-[#4A7C4B] border-2 border-[#4A7C4B] px-6 py-3 font-bold rounded-lg cursor-pointer transition-colors duration-300 hover:bg-green-50"
          >
            Change Password
          </button>
          <button 
            onClick={handleDeleteAccount}
            className="w-full bg-[#E74C3C] text-white border-none px-6 py-3 font-bold rounded-lg cursor-pointer transition-colors duration-300 hover:bg-[#C0392B]"
          >
            Delete Account
          </button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
