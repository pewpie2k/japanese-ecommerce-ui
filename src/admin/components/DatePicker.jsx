import React, { useState, useRef } from "react";
import ReactDatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./DatePicker.css";
import { Calendar } from "lucide-react";

const DatePicker = ({
  onChange,
  placeholder = "Chọn ngày",
  maxDate,
  minDate,
  error,
  required,
  id,
  className = "",
  value = "",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const datePickerRef = useRef(null);

  // Convert string date (yyyy-mm-dd) to Date object
  const getDateFromValue = (val) => {
    if (!val) return null;
    return new Date(val);
  };

  // Handle change from DatePicker
  const handleDatePickerChange = (date) => {
    if (date) {
      const formattedDate = date.toISOString().split("T")[0];
      onChange(formattedDate);
    } else {
      onChange("");
    }
    setIsOpen(false);
  };

  // Handle change from native input
  const handleInputChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <div className="relative">
      {/* Icon Calendar - Click to open DatePicker */}
      <span
        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zen-gray-400 z-10 cursor-pointer hover:text-sakura-primary transition-colors"
        onClick={() => setIsOpen(!isOpen)}
        title="Mở lịch chọn ngày"
      >
        <Calendar className="h-4 w-4" />
      </span>

      {/* Native Date Input - Allow manual typing */}
      <input
        id={id}
        type="date"
        value={value}
        onChange={handleInputChange}
        max={maxDate ? maxDate.toISOString().split("T")[0] : undefined}
        min={minDate ? minDate.toISOString().split("T")[0] : undefined}
        className={`form-input !pl-[30px] cursor-pointer ${
          error ? "error" : ""
        } ${className}`}
        required={required}
        placeholder={placeholder}
      />

      {/* ReactDatePicker Popup - Only shows when icon is clicked */}
      {isOpen && (
        <>
          {/* Overlay to close calendar when clicking outside */}
          <div
            className="fixed inset-0 z-20"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-30 mt-1">
            <ReactDatePicker
              ref={datePickerRef}
              selected={getDateFromValue(value)}
              onChange={handleDatePickerChange}
              dateFormat="dd/MM/yyyy"
              maxDate={maxDate}
              minDate={minDate}
              showYearDropdown
              showMonthDropdown
              dropdownMode="select"
              inline
              calendarClassName="custom-datepicker"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default DatePicker;
