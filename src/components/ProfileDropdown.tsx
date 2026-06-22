import React, { useState, useRef, useEffect } from "react";
import { useAppState } from "../stateContext";
import { UserRole } from "../types";
import { LogOut, User, Settings, Shield, ChevronDown, Key } from "lucide-react";

interface ProfileDropdownProps {
  onLogout: () => void;
  setActiveTab: (tab: string) => void;
}

export const ProfileDropdown: React.FC<ProfileDropdownProps> = ({
  onLogout,
  setActiveTab
}) => {
  const { currentUser } = useAppState();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  if (!currentUser) return null;

  const handleOptionClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  const getBadgeStyle = (role: UserRole) => {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return {
          bg: "bg-amber-100 text-amber-800 border-amber-200",
          text: "👑 King",
        };
      case UserRole.ADMIN:
        return {
          bg: "bg-blue-100 text-blue-800 border-blue-200",
          text: "🛡 Elite Admin",
        };
      default:
        return {
          bg: "bg-pink-100 text-[#E75480] border-pink-200",
          text: "🚀 Member",
        };
    }
  };

  const badge = getBadgeStyle(currentUser.role);

  return (
    <div className="relative" ref={dropdownRef} id="profile-dropdown-wrapper">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-pink-50/50 transition-all cursor-pointer border border-transparent hover:border-pink-100/60"
        id="profile-dropdown-trigger"
      >
        <div className="relative">
          <img
            referrerPolicy="no-referrer"
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-8.5 h-8.5 rounded-xl object-cover border-2 border-brand-premium/20 shadow-sm"
          />
          <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white" />
        </div>
        <div className="hidden md:block text-left max-w-[120px]">
          <p className="text-xs font-bold text-gray-800 truncate leading-none mb-0.5">
            {currentUser.name}
          </p>
          <span className="text-[10px] text-gray-400 font-medium font-mono">
            {currentUser.id}
          </span>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Floating Dropdown Panel */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white border border-pink-100 shadow-2xl p-2.5 space-y-2 z-50 animate-fade-in origin-top-right"
          id="profile-dropdown-menu"
        >
          {/* User Profile Summary Header */}
          <div className="p-3 bg-pink-50/20 rounded-xl border border-pink-50/40 flex items-center space-x-3">
            <img
              referrerPolicy="no-referrer"
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-11 h-11 rounded-lg object-cover border border-[#E75480]/30 shadow-sm"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-gray-800 truncate leading-normal">
                {currentUser.name}
              </p>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${badge.bg}`}>
                  {badge.text}
                </span>
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-pink-100/40 my-1" />

          {/* Quick Menu Options */}
          <div className="space-y-0.5">
            <button
              onClick={() => handleOptionClick("profile")}
              className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:text-brand-premium hover:bg-pink-50/30 transition-all cursor-pointer text-left"
            >
              <User className="w-4 h-4 text-gray-400" />
              <span>My Account Details</span>
            </button>

            {(currentUser.role === UserRole.SUPER_ADMIN || currentUser.role === UserRole.ADMIN) && (
              <button
                onClick={() => handleOptionClick("settings")}
                className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:text-brand-premium hover:bg-pink-50/30 transition-all cursor-pointer text-left"
              >
                <Settings className="w-4 h-4 text-gray-400" />
                <span>Console Settings</span>
              </button>
            )}
          </div>

          <div className="h-[1px] bg-pink-100/40 my-1" />

          {/* Dedicated Logout Action */}
          <button
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-600 hover:text-white hover:bg-red-500/90 hover:shadow-lg hover:shadow-red-500/15 transition-all cursor-pointer text-left"
            id="profile-dropdown-logout-btn"
          >
            <LogOut className="w-4 h-4" />
            <span>EXIT & LOG OUT LOCAL</span>
          </button>
        </div>
      )}
    </div>
  );
};
