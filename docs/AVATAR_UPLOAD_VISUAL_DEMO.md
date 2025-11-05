# 🎨 Visual Demo: Avatar Upload Feature

## 📸 Screenshots Mock

### **1. Initial State - Trước khi upload**

```
┌────────────────────────────────────────────────────┐
│  User Edit Modal - Thông tin cơ bản               │
├────────────────────────────────────────────────────┤
│                                                    │
│  👤 Avatar (Chọn ảnh hoặc nhập URL)                │
│  ┌──────────────┬────────────────────────────┐    │
│  │              │                            │    │
│  │  📤 Chọn ảnh  │  https://...              │    │
│  │              │                            │    │
│  └──────────────┴────────────────────────────┘    │
│                                                    │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB) │
│                                                    │
└────────────────────────────────────────────────────┘
```

### **2. File Picker Open**

```
┌────────────────────────────────────────────────────┐
│  📂 Select a file                                  │
├────────────────────────────────────────────────────┤
│                                                    │
│  📁 Desktop                                        │
│  📁 Documents                                      │
│  📁 Downloads                                      │
│  📁 Pictures                                       │
│    📷 avatar1.jpg         250 KB                   │
│    📷 profile_pic.png     1.2 MB  ← Selected       │
│    📷 team_photo.webp     800 KB                   │
│                                                    │
│  File type: Images (*.jpg, *.png, *.webp, *.gif)  │
│                                                    │
│  [Cancel]                            [Open] ✅     │
└────────────────────────────────────────────────────┘
```

### **3. Uploading State**

```
┌────────────────────────────────────────────────────┐
│  User Edit Modal - Thông tin cơ bản               │
├────────────────────────────────────────────────────┤
│                                                    │
│  👤 Avatar (Chọn ảnh hoặc nhập URL)                │
│  ┌──────────────┬────────────────────────────┐    │
│  │   ⏳ Đang    │                            │    │
│  │   upload...  │  Uploading...             │    │
│  │   (disabled) │                            │    │
│  └──────────────┴────────────────────────────┘    │
│                                                    │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB) │
│                                                    │
│  ┌──────────────────────────────────────────┐     │
│  │  ┌────────┐                              │     │
│  │  │        │                              │     │
│  │  │  ⏳💫  │  Uploading to Cloudinary...  │     │
│  │  │        │                              │     │
│  │  └────────┘  Please wait...              │     │
│  └──────────────────────────────────────────┘     │
└────────────────────────────────────────────────────┘
```

### **4. Success - After Upload**

```
┌────────────────────────────────────────────────────┐
│  User Edit Modal - Thông tin cơ bản               │
├────────────────────────────────────────────────────┤
│                                                    │
│  👤 Avatar (Chọn ảnh hoặc nhập URL)                │
│  ┌──────────────┬────────────────────────────┐    │
│  │              │ https://res.cloudinary.com │    │
│  │  📤 Chọn ảnh  │ /sakurahome/avatars/...    │    │
│  │              │                            │    │
│  └──────────────┴────────────────────────────┘    │
│                                                    │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB) │
│                                                    │
│  ┌──────────────────────────────────────────┐     │
│  │  ┌────────┐  🖼️ Avatar Preview           │     │
│  │  │        │                              │     │
│  │  │   👤   │  https://res.cloudinary.com  │     │
│  │  │        │  /sakurahome/avatars/...     │     │
│  │  └────────┘                              │     │
│  │             ❌ Xóa ảnh                    │     │
│  └──────────────────────────────────────────┘     │
│                                                    │
│  ┌────────────────────────────────────────────┐   │
│  │  [Hủy]                  [💾 Lưu thay đổi]  │   │
│  └────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────┘
```

### **5. Error State - Invalid File**

```
┌────────────────────────────────────────────────────┐
│  User Edit Modal - Thông tin cơ bản               │
├────────────────────────────────────────────────────┤
│                                                    │
│  👤 Avatar (Chọn ảnh hoặc nhập URL)                │
│  ┌──────────────┬────────────────────────────┐    │
│  │              │                            │    │
│  │  📤 Chọn ảnh  │                            │    │
│  │              │                            │    │
│  └──────────────┴────────────────────────────┘    │
│                                                    │
│  ❌ Invalid file type. Allowed: image/jpeg,       │
│     image/png, image/webp, image/gif              │
│                                                    │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB) │
│                                                    │
└────────────────────────────────────────────────────┘
```

### **6. Error State - File Too Large**

```
┌────────────────────────────────────────────────────┐
│  User Edit Modal - Thông tin cơ bản               │
├────────────────────────────────────────────────────┤
│                                                    │
│  👤 Avatar (Chọn ảnh hoặc nhập URL)                │
│  ┌──────────────┬────────────────────────────┐    │
│  │              │                            │    │
│  │  📤 Chọn ảnh  │                            │    │
│  │              │                            │    │
│  └──────────────┴────────────────────────────┘    │
│                                                    │
│  ❌ File too large. Maximum size: 10MB            │
│                                                    │
│  📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB) │
│                                                    │
└────────────────────────────────────────────────────┘
```

## 🎬 User Flow Animation

```
Step 1: Initial
┌─────────────┐
│ 📤 Chọn ảnh  │
└─────────────┘

     ↓ Click

Step 2: File Picker
┌─────────────────┐
│  📂 Choose File │
│  ┌───────────┐ │
│  │ 📷 file1  │ │
│  │ 📷 file2  │ ←── User selects
│  └───────────┘ │
└─────────────────┘

     ↓ Select

Step 3: Validation
┌─────────────────┐
│  ✅ Checking... │
│  • Type: OK     │
│  • Size: OK     │
└─────────────────┘

     ↓ Valid

Step 4: Upload
┌─────────────────┐
│ ⏳ Uploading...  │
│ [████████▒▒] 80%│
└─────────────────┘

     ↓ Success

Step 5: Preview
┌─────────────────┐
│  ┌────────┐     │
│  │   👤   │     │
│  └────────┘     │
│  ✅ Success     │
│  ❌ Remove      │
└─────────────────┘

     ↓ Submit

Step 6: Saved
┌─────────────────┐
│  ✅ Đã lưu!     │
│  Avatar updated │
└─────────────────┘
```

## 🎨 Color States

### **Button States**

```css
/* Normal */
.upload-button {
  background: #3b82f6; /* Blue 500 */
  color: white;
  cursor: pointer;
}

/* Hover */
.upload-button:hover {
  background: #2563eb; /* Blue 600 */
}

/* Uploading (Disabled) */
.upload-button:disabled {
  background: #3b82f6;
  opacity: 0.5;
  cursor: not-allowed;
}

/* Focus */
.upload-button:focus {
  ring: 2px #3b82f6;
  ring-offset: 2px;
}
```

### **Preview Box**

```css
/* Container */
.preview-box {
  background: #f9fafb; /* Gray 50 */
  border: 1px solid #e5e7eb; /* Gray 200 */
  border-radius: 0.5rem;
  padding: 0.75rem;
}

/* Avatar Image */
.avatar-preview {
  width: 96px;
  height: 96px;
  border-radius: 9999px; /* Full circle */
  border: 2px solid #3b82f6; /* Blue 500 */
  object-fit: cover;
}

/* Success Icon */
.success-icon {
  color: #10b981; /* Green 500 */
}

/* Delete Button */
.delete-button {
  color: #ef4444; /* Red 500 */
}

.delete-button:hover {
  color: #dc2626; /* Red 600 */
}
```

### **Error Messages**

```css
.error-message {
  color: #ef4444; /* Red 500 */
  font-size: 0.875rem;
  margin-top: 0.25rem;
}
```

## 🎭 Interactive Demo

### **HTML Structure**

```html
<div class="avatar-upload-section">
  <!-- Label -->
  <label class="form-label">
    <User size={16} class="inline" />
    Avatar
    <span class="text-xs text-gray-500">
      (Chọn ảnh hoặc nhập URL)
    </span>
  </label>

  <!-- Hidden file input -->
  <input
    type="file"
    ref={fileInputRef}
    accept="image/*"
    class="hidden"
    onChange={handleUpload}
  />

  <!-- Upload controls -->
  <div class="flex gap-2">
    <!-- Upload button -->
    <button
      type="button"
      onClick={triggerFileInput}
      disabled={uploading}
      class="upload-button"
    >
      {uploading ? (
        <>⏳ Đang upload...</>
      ) : (
        <>📤 Chọn ảnh</>
      )}
    </button>

    <!-- URL input -->
    <input
      type="url"
      value={avatarUrl}
      onChange={handleUrlChange}
      placeholder="hoặc nhập URL..."
      class="form-input flex-1"
    />
  </div>

  <!-- Error message -->
  {error && (
    <p class="error-message">
      ❌ {error}
    </p>
  )}

  <!-- Help text -->
  <p class="help-text">
    📁 File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB)
  </p>

  <!-- Preview -->
  {avatarUrl && (
    <div class="preview-box">
      <div class="flex items-start gap-4">
        <!-- Avatar image -->
        <div class="relative">
          <img
            src={avatarUrl}
            alt="Avatar"
            class="avatar-preview"
          />
          {uploading && (
            <div class="upload-overlay">
              <Loader class="animate-spin" />
            </div>
          )}
        </div>

        <!-- Info -->
        <div class="flex-1">
          <div class="success-icon">
            🖼️ Avatar Preview
          </div>
          <p class="url-text">
            {avatarUrl}
          </p>
          <button
            type="button"
            onClick={clearAvatar}
            class="delete-button"
          >
            ❌ Xóa ảnh
          </button>
        </div>
      </div>
    </div>
  )}
</div>
```

## 📱 Responsive Behavior

### **Desktop (> 768px)**

```
┌────────────────────────────────────┐
│  [📤 Chọn ảnh]  [URL input.......]  │
│                                    │
│  ┌──────────────────────────┐     │
│  │  [Avatar] [Preview Info] │     │
│  └──────────────────────────┘     │
└────────────────────────────────────┘
```

### **Mobile (< 768px)**

```
┌──────────────────┐
│  [📤 Chọn ảnh]    │
│  [URL input....]  │
│                  │
│  ┌────────────┐  │
│  │  [Avatar]  │  │
│  │            │  │
│  │  [Info]    │  │
│  └────────────┘  │
└──────────────────┘
```

## 🎯 Accessibility Features

### **Keyboard Navigation**

```
Tab → Focus upload button
Enter/Space → Open file picker
Tab → Focus URL input
Tab → Focus delete button (if preview shown)
```

### **Screen Reader**

```html
<button aria-label="Upload avatar image">📤 Chọn ảnh</button>

<input aria-label="Avatar URL" aria-describedby="avatar-help" />

<p id="avatar-help">File hợp lệ: JPG, PNG, WebP, GIF (tối đa 10MB)</p>

<div role="status" aria-live="polite">
  {uploading && "Đang upload ảnh..."} {uploaded && "Upload thành công!"} {error
  && `Lỗi: ${error}`}
</div>
```

## 🔄 State Transitions

```
┌─────────┐
│ Initial │
└────┬────┘
     │
     │ Click "Chọn ảnh"
     ↓
┌──────────┐
│ Picking  │
└────┬─────┘
     │
     │ Select file
     ↓
┌────────────┐
│ Validating │
└─────┬──────┘
      │
      ├─ Invalid → Show error → Back to Initial
      │
      └─ Valid
         ↓
    ┌───────────┐
    │ Uploading │
    └─────┬─────┘
          │
          ├─ Error → Show error → Back to Initial
          │
          └─ Success
             ↓
        ┌─────────┐
        │ Preview │
        └────┬────┘
             │
             ├─ Delete → Back to Initial
             │
             └─ Submit → Save
```

---

**🎨 Visual demo này giúp hiểu rõ hơn về UX flow và UI states của tính năng upload avatar!**
