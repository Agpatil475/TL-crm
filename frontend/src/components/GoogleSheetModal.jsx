// frontend/src/components/GoogleSheetModal.jsx
import React, { useEffect, useState } from "react";
import axios from "../utils/axiosConfig";
import { toast } from "react-toastify";

const GoogleSheetModal = ({ onClose, userId, oauthCallbackParams }) => {
  const [step, setStep] = useState(0);
  const [campaigns, setCampaigns] = useState([]);
  const [users, setUsers] = useState([]);
  const [sheetHeaders, setSheetHeaders] = useState([]);
  const [formData, setFormData] = useState({
    action: "add",
    campaignId: "",
    newCampaign: "",
    sheetId: "",
    fullSheetUrl: "",
    mappings: {
      contactName: "",
      primaryNumber: "",
      altNumber: "",
      email: "",
    },
    additional: {
      duplicateRule: "merge",
      followUp: "",
      assignTo: [],
    },
  });

  const [googleTokens, setGoogleTokens] = useState(null);

  useEffect(() => {
    console.log("GoogleSheetModal received userId:", userId);

    axios
      .get("/api/campaigns")
      .then((res) => setCampaigns(res.data))
      .catch((error) => {
        console.error("Failed to load campaigns:", error);
        toast.error("Failed to load campaigns");
      });

    axios
      .get("/api/auth/users?limit=100")
      .then((res) => setUsers(res.data.users))
      .catch((error) => {
        console.error("Failed to load users for assignment:", error);
        toast.error("Failed to load users for assignment.");
      });

    if (oauthCallbackParams) {
      console.log(
        "GoogleSheetModal processing oauthCallbackParams:",
        oauthCallbackParams
      );
      const {
        googleAuthSuccess,
        googleAuthError,
        callbackState,
        accessToken,
        refreshToken,
      } = oauthCallbackParams;

      try {
        const parsedState = JSON.parse(decodeURIComponent(callbackState));
        const { userId: callbackUserId, sheetId: extractedSheetId } =
          parsedState;

        if (parseInt(callbackUserId) === userId) {
          if (googleAuthSuccess === "true") {
            setFormData((prev) => ({ ...prev, sheetId: extractedSheetId }));
            setGoogleTokens({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            setStep(2);
            toast.success("Google Account linked successfully!");
            fetchSheetHeadersOnOAuthSuccess(extractedSheetId, {
              access_token: accessToken,
              refresh_token: refreshToken,
            });
          } else if (googleAuthError) {
            toast.error(
              `Google Account linking failed: ${decodeURIComponent(
                googleAuthError
              )}`
            );
            setStep(0);
          }
        } else {
          console.warn(
            "OAuth callback userId mismatch or missing. Ignoring callback for this modal."
          );
          setStep(0);
        }
      } catch (e) {
        console.error("Error parsing OAuth state or processing callback:", e);
        toast.error("Error processing Google OAuth. Please try again.");
        setStep(0);
      }
    }
  }, [userId, oauthCallbackParams]);

  const fetchSheetHeadersOnOAuthSuccess = async (sheetId, tokens) => {
    try {
      const res = await axios.post("/api/google-sheets/headers", {
        sheetId: sheetId,
        userId: userId,
        token: tokens,
      });
      setSheetHeaders(res.data.headers);
      console.log("Sheet headers fetched:", res.data.headers);
    } catch (error) {
      console.error(
        "Error fetching sheet headers after OAuth:",
        error.response?.data?.message || error.message
      );
      toast.error(
        `Failed to fetch sheet headers after linking: ${
          error.response?.data?.message || error.message
        }`
      );
      setStep(1);
    }
  };

  const extractSheetIdFromUrl = (url) => {
    try {
      const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        return match[1];
      }
    } catch (e) {
      console.error("Error extracting sheet ID:", e);
    }
    return null;
  };

  const initiateGoogleOAuth = () => {
    console.log("initiateGoogleOAuth called.");
    if (!userId) {
      console.error(
        "initiateGoogleOAuth: userId is NULL or UNDEFINED. Cannot proceed with OAuth."
      );
      toast.error("User ID is missing. Please ensure you are logged in.");
      return;
    }
    if (!formData.fullSheetUrl) {
      // Check the full URL input.
      console.error("initiateGoogleOAuth: Google Sheet URL is missing.");
      toast.error("Please enter Google Sheet URL before linking your account.");
      setStep(0);
      return;
    }

    const extractedSheetId = extractSheetIdFromUrl(formData.fullSheetUrl);
    if (!extractedSheetId) {
      toast.error(
        "Could not extract Sheet ID from the provided URL. Please ensure it's a valid Google Sheet URL."
      );
      setStep(0);
      return;
    }
    const stateParam = encodeURIComponent(
      JSON.stringify({ userId: userId, sheetId: extractedSheetId })
    );
    const redirectUrl = `/api/google-sheets/initiate?userId=${userId}&state=${stateParam}`;
    console.log(`Attempting redirect to: ${redirectUrl}`);
    window.location.href = redirectUrl;
  };

  const handleNext = async () => {
    console.log("handleNext called. Current step:", step);

    if (step === 0) {
      if (!formData.fullSheetUrl)
        return toast.error("Please enter Google Sheet URL");
      const extractedId = extractSheetIdFromUrl(formData.fullSheetUrl);
      if (!extractedId) {
        return toast.error(
          "Could not extract Sheet ID from the provided URL. Please enter a valid Google Sheet URL."
        );
      }
      setFormData((prev) => ({ ...prev, sheetId: extractedId }));
      setStep(1);
      return;
    }

    if (step === 1) {
      if (!googleTokens) {
        initiateGoogleOAuth();
      } else {
        setStep(2);
      }
      return;
    }

    if (step === 2) {
      if (formData.action === "add" && !formData.campaignId)
        return toast.error("Select an existing campaign");
      if (formData.action === "new" && !formData.newCampaign)
        return toast.error("Enter a new campaign name");

      setStep(3);
      return;
    }

    if (step === 3) {
      if (!formData.mappings.contactName) {
        return toast.error("Contact Name is a mandatory mapping.");
      }
      if (!formData.mappings.primaryNumber) {
        return toast.error("Primary Number is a mandatory mapping.");
      }
      setStep(4);
      return;
    }
  };

  const handleBack = () => {
    console.log("handleBack called. Current step:", step);
    if (step === 0) {
      onClose();
    } else {
      setStep(step - 1);
    }
  };

  const removeUser = (id) => {
    setFormData((prev) => ({
      ...prev,
      additional: {
        ...prev.additional,
        assignTo: prev.additional.assignTo.filter((u) => u !== id),
      },
    }));
  };

  const handleSubmit = async () => {
    console.log("handleSubmit called.");
    if (!googleTokens) {
      return toast.error(
        "Google account not linked. Please link it before uploading."
      );
    }
    if (!formData.mappings.contactName || !formData.mappings.primaryNumber) {
      return toast.error(
        "Contact Name and Primary Number must be mapped before uploading."
      );
    }

    try {
      const payload = {
        userId,
        sheetId: formData.sheetId,
        sheetName: "Sheet1",
        campaignId: formData.action === "add" ? formData.campaignId : null,
        newCampaign: formData.action === "new" ? formData.newCampaign : null,
        mappings: formData.mappings,
        additional: {
          assignTo: formData.additional.assignTo,
          followUp: formData.additional.followUp,
          duplicateRule: formData.additional.duplicateRule,
        },
        token: googleTokens,
      };

      await axios.post("/api/google-sheets/sync", payload);

      toast.success("Google Sheet leads uploaded & synced successfully!");
      onClose();
    } catch (error) {
      console.error("Upload/Sync Error:", error);
      toast.error(
        `Failed to upload/sync: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white w-[600px] max-h-[90vh] overflow-auto rounded-2xl p-6 shadow-xl">
        <h2 className="text-xl font-semibold text-purple-700 mb-4">
          Upload Google Sheet
        </h2>

        {/* STEP 0: Enter Google Sheet URL */}
        {step === 0 && (
          <div className="space-y-4">
            <label className="block font-medium text-gray-700">
              Google Sheet URL:
            </label>
            <input
              type="text"
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
              placeholder="Enter Google Sheet URL (e.g., https://docs.google.com/spreadsheets/d/...)"
              value={formData.fullSheetUrl}
              onChange={(e) =>
                setFormData({ ...formData, fullSheetUrl: e.target.value })
              }
            />
            <p className="text-sm text-gray-500 mt-2">
              You can find the Sheet URL in your browser's address bar when
              viewing your Google Sheet.
            </p>
          </div>
        )}

        {/* STEP 1: Initiate Google OAuth */}
        {step === 1 && (
          <div className="space-y-4 text-center py-8">
            <p className="text-lg text-gray-800">
              To integrate your Google Sheet, please link your Google Account
              with NeoDove.
            </p>
            <button
              onClick={initiateGoogleOAuth}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Link Google Account
            </button>
            {!googleTokens && (
              <p className="text-sm text-gray-500 mt-2">
                You will be redirected to Google for authentication.
              </p>
            )}
            {googleTokens && (
              <p className="text-green-600 font-medium mt-4">
                Google Account linked! Click "Next" to proceed with sheet
                integration.
              </p>
            )}
          </div>
        )}

        {/* STEP 2: Campaign Selection */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="mt-6">
              <label className="font-medium block text-gray-700 mb-2">
                Choose Campaign Option:
              </label>
              <div className="flex items-center space-x-6">
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    name="campaignAction"
                    className="form-radio text-purple-600"
                    checked={formData.action === "add"}
                    onChange={() => setFormData({ ...formData, action: "add" })}
                  />
                  <span className="ml-2 text-gray-700">Add to Existing</span>
                </label>
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    name="campaignAction"
                    className="form-radio text-purple-600"
                    checked={formData.action === "new"}
                    onChange={() => setFormData({ ...formData, action: "new" })}
                  />
                  <span className="ml-2 text-gray-700">Create New</span>
                </label>
              </div>

              {formData.action === "add" ? (
                <select
                  className="w-full mt-4 p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  value={formData.campaignId}
                  onChange={(e) =>
                    setFormData({ ...formData, campaignId: e.target.value })
                  }
                >
                  <option value="">-- Select Campaign --</option>
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  className="w-full mt-4 p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                  placeholder="New Campaign Name"
                  value={formData.newCampaign}
                  onChange={(e) =>
                    setFormData({ ...formData, newCampaign: e.target.value })
                  }
                />
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Mapping */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-medium text-gray-800 mb-3">
              Map Google Sheet Columns:
            </h3>
            <p className="text-sm text-gray-600">
              You have to match the fields against the same fields from the
              dropdown. Under dropdown you will get all the options of the
              fields you have in your Google Sheet as columns. You need to map "
              <span className="font-semibold">Contact Name</span>" & "
              <span className="font-semibold">Contact Number</span>". All other
              details you have in your Your Google Sheet can be created with the
              lead without mapping.
            </p>
            {/* Iterate over the predefined mapping fields (contactName, primaryNumber, etc.) */}
            {["contactName", "primaryNumber", "altNumber", "email"].map(
              (field) => (
                <div key={field} className="mb-3">
                  <label className="capitalize block text-gray-700 mb-1">
                    {field.replace(/([A-Z])/g, " $1")}:
                    {(field === "contactName" || field === "primaryNumber") && (
                      <span className="text-red-500 text-sm ml-1">
                        * Mandatory
                      </span>
                    )}
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                    value={formData.mappings[field]}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        mappings: { ...prev.mappings, [field]: e.target.value },
                      }))
                    }
                  >
                    <option value="">-- Not Mapped --</option>
                    {/* CRITICAL FIX: Map over sheetHeaders to create options */}
                    {sheetHeaders.map((header, index) => (
                      <option key={index} value={header}>
                        {header}
                      </option>
                    ))}
                  </select>
                </div>
              )
            )}
          </div>
        )}

        {/* STEP 4: Final Settings */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <label
                htmlFor="followUp"
                className="block text-gray-700 font-medium mb-1"
              >
                Set Follow-Up (optional)
              </label>
              <input
                type="datetime-local"
                id="followUp"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                value={formData.additional.followUp}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    additional: {
                      ...prev.additional,
                      followUp: e.target.value,
                    },
                  }))
                }
              />
            </div>

            <div>
              <label
                htmlFor="duplicateRule"
                className="block text-gray-700 font-medium mb-1"
              >
                Lead Duplicate Handling
              </label>
              <select
                id="duplicateRule"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                value={formData.additional.duplicateRule}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    additional: {
                      ...prev.additional,
                      duplicateRule: e.target.value,
                    },
                  }))
                }
              >
                <option value="merge">
                  Merge Duplicates (Update existing lead data)
                </option>
                <option value="skip">
                  Skip Duplicates (Do not create if primary number exists)
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="assignToUsers"
                className="block text-gray-700 font-medium mb-1"
              >
                Assign To Users (optional)
              </label>
              <select
                id="assignToUsers"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (val && !formData.additional.assignTo.includes(val)) {
                    setFormData((prev) => ({
                      ...prev,
                      additional: {
                        ...prev.additional,
                        assignTo: [...prev.additional.assignTo, val],
                      },
                    }));
                  }
                }}
                value=""
              >
                <option value="">-- Select User --</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap mt-3 gap-2">
                {formData.additional.assignTo.map((uid) => {
                  const user = users.find((u) => u.id === uid);
                  return (
                    <div
                      key={uid}
                      className="px-3 py-1 bg-gray-200 text-gray-800 rounded-full flex items-center text-sm"
                    >
                      <span>{user?.name || `User ID: ${uid}`}</span>
                      <button
                        onClick={() => removeUser(uid)}
                        className="ml-2 text-red-600 hover:text-red-800 font-bold leading-none"
                        aria-label={`Remove ${user?.name || "user"}`}
                      >
                        ×
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ACTIONS (Footer) */}
        <div className="flex justify-between mt-8 pt-4 border-t border-gray-200">
          <button
            onClick={handleBack}
            className="bg-gray-200 text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-300 transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            {step === 0 ? "Close" : "Back"}
          </button>
          {step < 4 ? ( // Max step is 4 (Final Settings), so next is possible till step 3
            <button
              onClick={handleNext}
              className="bg-purple-600 text-white px-5 py-2 rounded-lg hover:bg-purple-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {step === 1 && !googleTokens ? "Link Account & Next" : "Next →"}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition duration-200 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Upload Google Sheet
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default GoogleSheetModal;
