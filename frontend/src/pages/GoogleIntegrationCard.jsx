// frontend/src/GoogleIntegrationCard.jsx
import React, { useState, useEffect } from "react";
import axios from "../utils/axiosConfig";
import { toast } from "react-toastify";
import GoogleSheetModal from "../components/GoogleSheetModal";

const MockLoggedInUserId = 1;

const GoogleIntegrationCard = () => {
  const [openModal, setOpenModal] = useState(false);
  const [activeIntegrations, setActiveIntegrations] = useState([]);
  const [oauthSuccessParams, setOauthSuccessParams] = useState(null);
  const userId = MockLoggedInUserId;

  const fetchActiveIntegrations = async () => {
    if (!userId) {
      console.warn(
        "User ID not available in GoogleIntegrationCard, cannot fetch integrations."
      );
      setActiveIntegrations([]);
      return;
    }
    try {
      const res = await axios.get(
        `/api/google-sheets/integrations?userId=${userId}`
      );
      setActiveIntegrations(res.data.integrations);
      console.log("Fetched Active Integrations:", res.data.integrations);
    } catch (error) {
      console.error(
        "Error fetching active integrations in GoogleIntegrationCard:",
        error.response?.data?.message || error.message
      );
      toast.error("Failed to load active integrations.");
    }
  };

  const handleSyncClick = async (integrationId, userId) => {
    console.log(
      `handleSyncClick called for integrationId: ${integrationId}, userId: ${userId}`
    );
    if (!integrationId || !userId) {
      console.error("Sync: Missing integration ID or user ID.");
      toast.error("Cannot sync: Missing integration details.");
      return;
    }

    try {
      toast.info("Syncing sheet... Please wait.");
      const res = await axios.post(
        `/api/google-sheets/integrations/${integrationId}/sync`,
        { userId: userId }
      );

      toast.success(res.data.message || "Sheet synced successfully!");
      console.log("Sync successful response:", res.data);
      fetchActiveIntegrations();
    } catch (error) {
      console.error(
        "Error syncing existing integration:",
        error.response?.data?.message || error.message,
        error
      );
      toast.error(
        `Failed to sync sheet: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };

  useEffect(() => {
    console.log("GoogleIntegrationCard useEffect: userId is", userId);
    fetchActiveIntegrations();

    const urlParams = new URLSearchParams(window.location.search);
    const googleAuthSuccess = urlParams.get("googleAuthSuccess");
    const googleAuthError = urlParams.get("googleAuthError");
    const callbackUserId = urlParams.get("userId");
    const callbackState = urlParams.get("state");
    const accessToken = urlParams.get("accessToken");
    const refreshToken = urlParams.get("refreshToken");

    if (
      (googleAuthSuccess || googleAuthError) &&
      parseInt(callbackUserId) === userId
    ) {
      setOauthSuccessParams({
        googleAuthSuccess,
        googleAuthError,
        callbackUserId,
        callbackState,
        accessToken,
        refreshToken,
      });
      setOpenModal(true);
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [userId]);

  return (
    <div className="min-h-screen p-8 bg-gray-50 flex flex-col items-center justify-start">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        CRM Integrations
      </h1>

      <div className="bg-white w-52 h-64 rounded-xl shadow-lg p-4 flex flex-col items-center justify-between mb-8">
        <img
          src="src/assets/google_sheets.png"
          alt="Google Sheets"
          className="w-12 h-12 mt-2"
        />
        <div className="text-center font-medium mt-2">Google Sheets</div>
        <button
          className="mt-4 bg-purple-600 text-white text-sm px-4 py-1 rounded hover:bg-purple-700"
          onClick={() => setOpenModal(true)}
        >
          Integrate New Sheet →
        </button>
      </div>

      <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-semibold text-purple-700 mb-4">
          Your Active Google Sheet Integrations
        </h2>
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Sheet Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Campaign
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Synced
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {activeIntegrations.length > 0 ? (
              activeIntegrations.map((integration) => (
                <tr key={integration.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {integration.actual_sheet_name}{" "}
                    {/* Use actual_sheet_name */}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {integration.campaign_id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(integration.last_synced).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleSyncClick(integration.id, userId)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      Sync
                    </button>
                    <button
                      onClick={async () => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete this integration?"
                          )
                        ) {
                          try {
                            await axios.delete(
                              `/api/google-sheets/integration/${integration.id}`
                            );
                            toast.success("Integration deleted successfully!");
                            fetchActiveIntegrations();
                          } catch (error) {
                            console.error("Error deleting integration:", error);
                            toast.error("Failed to delete integration.");
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                  No active integrations found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {openModal && (
        <GoogleSheetModal
          isOpen={openModal}
          onClose={() => {
            setOpenModal(false);
            setOauthSuccessParams(null);
            fetchActiveIntegrations();
          }}
          userId={userId}
          oauthCallbackParams={oauthSuccessParams}
        />
      )}
    </div>
  );
};

export default GoogleIntegrationCard;
