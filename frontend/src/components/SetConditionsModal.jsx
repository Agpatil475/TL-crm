import React, { useState, useEffect } from "react";
import {
  PlusCircleIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline"; // Using outline for consistency

const SetConditionsModal = ({ onClose, onSave, initialConditions, agents }) => {
  const [columnName, setColumnName] = useState(
    initialConditions?.columnName || ""
  );
  const [conditions, setConditions] = useState(
    initialConditions?.options || [{ id: 1, value: "", assignToUserId: "" }]
  );
  const [otherwiseAssignTo, setOtherwiseAssignTo] = useState(
    initialConditions?.otherwiseAssignTo || ""
  );
  const [nextConditionId, setNextConditionId] = useState(
    conditions.length > 0 ? Math.max(...conditions.map((c) => c.id)) + 1 : 2
  );

  useEffect(() => {
    // If initialConditions are provided and they have options, use them.
    // Otherwise, ensure there's at least one empty condition row.
    if (
      initialConditions &&
      initialConditions.options &&
      initialConditions.options.length > 0
    ) {
      setConditions(initialConditions.options);
      setNextConditionId(
        Math.max(...initialConditions.options.map((c) => c.id)) + 1
      );
    } else if (conditions.length === 0) {
      setConditions([{ id: 1, value: "", assignToUserId: "" }]);
    }
  }, [initialConditions]); // Run only on mount or when initialConditions prop changes

  const handleAddCondition = () => {
    setConditions([
      ...conditions,
      { id: nextConditionId, value: "", assignToUserId: "" },
    ]);
    setNextConditionId(nextConditionId + 1);
  };

  const handleDeleteCondition = (idToDelete) => {
    setConditions(
      conditions.filter((condition) => condition.id !== idToDelete)
    );
  };

  const handleConditionChange = (id, field, value) => {
    setConditions(
      conditions.map((condition) =>
        condition.id === id ? { ...condition, [field]: value } : condition
      )
    );
  };

  const handleSubmit = () => {
    // Basic validation
    if (!columnName.trim()) {
      alert("Please enter a 'Field Name' (e.g., Name, City, etc.)");
      return;
    }
    const isValid = conditions.every((c) => c.value.trim() && c.assignToUserId);
    if (!isValid) {
      alert("Please ensure all conditions have a value and an assigned user.");
      return;
    }

    onSave({
      columnName,
      options: conditions,
      otherwiseAssignTo,
    });
    onClose();
  };

  const agentOptions = agents.map((agent) => ({
    value: agent.id,
    label: agent.name,
  }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            Set Conditions
          </h3>
          <button
            type="button"
            className="text-gray-400 bg-transparent hover:bg-gray-200 hover:text-gray-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center"
            onClick={onClose}
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <div className="mb-4">
            <label
              htmlFor="column-name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              If lead has data:
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                id="column-name"
                placeholder="Ex. Name, City, etc (Field Name)"
                className="flex-grow p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
                value={columnName}
                onChange={(e) => setColumnName(e.target.value)}
              />
              {/* <button type="button" className="p-2 text-purple-600 hover:text-purple-800">
                <PlusCircleIcon className="h-6 w-6" />
              </button> */}
            </div>
          </div>

          {conditions.map((condition) => (
            <div
              key={condition.id}
              className="mb-4 p-3 border border-gray-200 rounded-md bg-gray-50"
            >
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-800">
                  Option {conditions.indexOf(condition) + 1}
                </span>
                {conditions.length > 1 && ( // Only show delete if there's more than one option
                  <button
                    type="button"
                    onClick={() => handleDeleteCondition(condition.id)}
                    className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-100"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`condition-value-${condition.id}`}
                    className="sr-only"
                  >
                    Value
                  </label>
                  <input
                    type="text"
                    id={`condition-value-${condition.id}`}
                    placeholder="Ex. Name, City, etc (Value)"
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500"
                    value={condition.value}
                    onChange={(e) =>
                      handleConditionChange(
                        condition.id,
                        "value",
                        e.target.value
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700 whitespace-nowrap">
                    then assign lead to User:
                  </span>
                  <select
                    id={`assign-user-${condition.id}`}
                    value={condition.assignToUserId}
                    onChange={(e) =>
                      handleConditionChange(
                        condition.id,
                        "assignToUserId",
                        parseInt(e.target.value)
                      )
                    }
                    className="flex-grow p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
                  >
                    <option value="">Choose User</option>
                    {agentOptions.map((agent) => (
                      <option key={agent.value} value={agent.value}>
                        {agent.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={handleAddCondition}
            className="flex items-center text-purple-600 hover:text-purple-800 text-sm font-medium mt-2"
          >
            <PlusCircleIcon className="h-5 w-5 mr-1" /> Add another
          </button>

          <div className="mt-6 border-t border-gray-200 pt-4">
            <label
              htmlFor="otherwise-assign"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Otherwise assign lead to:
            </label>
            <select
              id="otherwise-assign"
              value={otherwiseAssignTo}
              onChange={(e) =>
                setOtherwiseAssignTo(parseInt(e.target.value) || e.target.value)
              } // Handle 'Choose User' string
              className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 bg-white"
            >
              <option value="">Choose User</option>
              {agentOptions.map((agent) => (
                <option key={agent.value} value={agent.value}>
                  {agent.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end p-5 bg-gray-50 border-t border-gray-200 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 rounded-md border border-gray-300 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="ml-3 px-5 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetConditionsModal;
