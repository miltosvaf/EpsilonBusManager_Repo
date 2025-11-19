# Epsilon Bus Management - Deployment Guide

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Setup on Local PC](#project-setup-on-local-pc)
3. [Development Environment Setup](#development-environment-setup)
4. [Building for Production](#building-for-production)
5. [IIS Configuration](#iis-configuration)
6. [.NET API CORS Configuration](#net-api-cors-configuration)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Software Requirements
- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)
- **IIS** (Internet Information Services) - Windows Feature
- **.NET Runtime** (for your API)
- **SQL Server** (already configured)

### Verify Installations
```bash
node --version   # Should show v18.x or higher
npm --version    # Should show 9.x or higher
```

---

## Project Setup on Local PC

### Step 1: Download Project Files

You have two options:

#### Option A: Download from Bolt (if available)
1. Download the project as a ZIP file from Bolt
2. Extract to a location on your PC, e.g., `C:\Projects\epsilon-bus-frontend`

#### Option B: Manual Setup
1. Create a new folder: `C:\Projects\epsilon-bus-frontend`
2. Copy all the files from the Bolt environment to this folder
3. Ensure you have all these files/folders:
   ```
   epsilon-bus-frontend/
   ├── src/
   ├── public/
   ├── index.html
   ├── package.json
   ├── vite.config.ts
   ├── tsconfig.json
   └── .env.local
   ```

### Step 2: Install Dependencies

Open **Command Prompt** or **PowerShell** as Administrator:

```bash
# Navigate to project folder
cd C:\Projects\epsilon-bus-frontend

# Install dependencies
npm install
```

This will take a few minutes and create a `node_modules` folder with all required packages.

### Step 3: Configure Environment Variables

Edit `.env.local` file:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Important:** If your .NET API runs on a different port, update `5000` accordingly.

---

## Development Environment Setup

### Step 1: Start Your .NET API

First, ensure your .NET API is running:

```bash
# Navigate to your API project
cd C:\Path\To\Your\EpsilonBusAPI

# Run the API
dotnet run
```

Verify it's running by checking the console output. You should see something like:
```
Now listening on: http://localhost:5000
```

You can also test a specific endpoint if you have one implemented, for example:
```
http://localhost:5000/api/health
```

### Step 2: Start React Development Server

In a **new** Command Prompt/PowerShell window:

```bash
# Navigate to frontend folder
cd C:\Projects\epsilon-bus-frontend

# Start development server
npm run dev
```

You should see output like:
```
  VITE v6.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

### Step 3: Test the Application

1. Open browser to `http://localhost:5173`
2. You should see the login page
3. Try logging in with test credentials (you'll need to create these in your API)

---

## Building for Production

### Step 1: Build the React Application

```bash
# Navigate to frontend folder
cd C:\Projects\epsilon-bus-frontend

# Build for production
npm run build
```

This creates a `dist` folder with optimized production files:
```
dist/
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
├── index.html
└── web.config
```

### Step 2: Verify Build

Check that the `dist` folder was created successfully:
```bash
dir dist
```

---

## IIS Configuration

### Part 1: Install IIS and Required Features

#### Enable IIS on Windows

1. Open **Control Panel** → **Programs** → **Turn Windows features on or off**
2. Enable these features:
   - ☑ Internet Information Services
   - ☑ Web Management Tools
     - ☑ IIS Management Console
   - ☑ World Wide Web Services
     - ☑ Application Development Features
       - ☑ ASP.NET 4.8 (or latest)
     - ☑ Common HTTP Features
       - ☑ Default Document
       - ☑ Directory Browsing
       - ☑ HTTP Errors
       - ☑ Static Content

3. Click **OK** and wait for installation

#### Install URL Rewrite Module

1. Download **URL Rewrite Module 2.1** from Microsoft:
   - [Download Link](https://www.iis.net/downloads/microsoft/url-rewrite)
2. Run the installer
3. Restart IIS after installation

### Part 2: Create IIS Website

#### Step 1: Copy Build Files to IIS

1. Create a folder for your website:
   ```
   C:\inetpub\wwwroot\epsilon-bus-frontend
   ```

2. Copy **everything** from the `dist` folder to this location:
   ```bash
   xcopy /E /I C:\Projects\epsilon-bus-frontend\dist C:\inetpub\wwwroot\epsilon-bus-frontend
   ```

#### Step 2: Configure IIS Site

1. Open **IIS Manager** (search for "IIS" in Start Menu)

2. In the left panel, expand your computer name → **Sites**

3. Right-click **Sites** → **Add Website**

4. Configure the new site:
   - **Site name:** `EpsilonBusFrontend`
   - **Physical path:** `C:\inetpub\wwwroot\epsilon-bus-frontend`
   - **Binding:**
     - Type: `http`
     - IP address: `All Unassigned`
     - Port: `80` (or `8080` if port 80 is in use)
     - Host name: (leave empty for localhost, or enter your domain)

5. Click **OK**

#### Step 3: Configure Application Pool

1. In IIS Manager, click **Application Pools** in the left panel

2. Find `EpsilonBusFrontend` pool (created automatically)

3. Right-click → **Advanced Settings**

4. Verify these settings:
   - **.NET CLR Version:** `No Managed Code` (for static files)
   - **Start Mode:** `AlwaysRunning`
   - **Identity:** `ApplicationPoolIdentity`

5. Click **OK**

#### Step 4: Verify web.config

The `web.config` file should already be in your `dist` folder and copied to IIS. Verify it exists at:
```
C:\inetpub\wwwroot\epsilon-bus-frontend\web.config
```

Content should be:
```xml
<?xml version="1.0" encoding="utf-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
            <add input="{REQUEST_URI}" pattern="^/(api)" negate="true" />
          </conditions>
          <action type="Rewrite" url="/" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

#### Step 5: Set Permissions

1. Right-click on `C:\inetpub\wwwroot\epsilon-bus-frontend` in Windows Explorer

2. **Properties** → **Security** tab

3. Click **Edit** → **Add**

4. Enter: `IIS_IUSRS`

5. Click **Check Names** → **OK**

6. Give **Read & Execute** permissions

7. Click **OK** to save

#### Step 6: Start the Website

1. In IIS Manager, select your site **EpsilonBusFrontend**

2. In the right panel, click **Start**

3. Verify it shows "Started" status

---

## .NET API CORS Configuration

Your React app needs to call your .NET API. Configure CORS in your API:

### Step 1: Install CORS Package (if not already installed)

In your .NET API project:

```bash
dotnet add package Microsoft.AspNetCore.Cors
```

### Step 2: Configure CORS in Program.cs or Startup.cs

#### For .NET 6+ (Program.cs):

```csharp
var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend",
        policy =>
        {
            policy.WithOrigins(
                "http://localhost:5173",  // Dev server
                "http://localhost",        // IIS on port 80
                "http://localhost:8080"    // IIS on port 8080 (if used)
            )
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
        });
});

var app = builder.Build();

// Use CORS
app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
```

#### For .NET 5 and earlier (Startup.cs):

```csharp
public void ConfigureServices(IServiceCollection services)
{
    services.AddControllers();

    // Add CORS
    services.AddCors(options =>
    {
        options.AddPolicy("AllowFrontend",
            policy =>
            {
                policy.WithOrigins(
                    "http://localhost:5173",
                    "http://localhost",
                    "http://localhost:8080"
                )
                .AllowAnyMethod()
                .AllowAnyHeader()
                .AllowCredentials();
            });
    });
}

public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
{
    // Use CORS - must be before UseAuthentication/UseAuthorization
    app.UseCors("AllowFrontend");

    app.UseRouting();
    app.UseAuthentication();
    app.UseAuthorization();

    app.UseEndpoints(endpoints =>
    {
        endpoints.MapControllers();
    });
}
```

### Step 3: Restart API

```bash
# Stop the API (Ctrl+C)
# Start it again
dotnet run
```

---

## Testing the Deployment

### Step 1: Access the Application

Open your browser and navigate to:
- **Development:** `http://localhost:5173`
- **IIS Production:** `http://localhost` (or `http://localhost:8080`)

### Step 2: Verify Functionality

1. **Login Page Loads:** You should see the Epsilon Bus Management login page

2. **API Connection:** Check browser Developer Tools (F12) → Network tab
   - Try logging in
   - You should see a request to `http://localhost:5000/api/auth/login`
   - Status should be 200 (success) or 401 (unauthorized, but connection works)

3. **Routing Works:** After login, you should navigate to the dashboard without page refresh

### Step 3: Check for Errors

If something doesn't work:

1. **Open Browser Console** (F12) → Console tab
2. Look for errors (red messages)
3. Check Network tab for failed requests
4. See Troubleshooting section below

---

## Troubleshooting

### Issue: "Cannot GET /" or 404 Error in IIS

**Cause:** URL Rewrite not working

**Solution:**
1. Verify URL Rewrite Module is installed
2. Check `web.config` exists in the IIS folder
3. Restart IIS: `iisreset` in Command Prompt (as Administrator)

---

### Issue: CORS Error in Browser Console

**Error:** `Access to fetch at 'http://localhost:5000/api/...' has been blocked by CORS policy`

**Solution:**
1. Verify CORS is configured in your .NET API (see section above)
2. Check the origin URLs match exactly (including http/https)
3. Restart your .NET API after changing CORS settings

---

### Issue: API Calls Go to Wrong URL

**Cause:** Environment variable not loaded correctly

**Solution:**

For **Development** (npm run dev):
- Check `.env.local` has correct API URL
- Restart dev server after changing .env files

For **Production** (IIS):
- The API URL is **baked into the build**
- If you need to change it, rebuild:
  ```bash
  npm run build
  xcopy /E /I dist C:\inetpub\wwwroot\epsilon-bus-frontend
  ```

---

### Issue: White Screen or Blank Page

**Cause:** JavaScript errors or incorrect base path

**Solution:**
1. Open Browser Console (F12) → Console tab
2. Look for errors
3. Check Network tab for 404 errors on .js/.css files
4. Verify all files copied correctly to IIS folder

---

### Issue: IIS Shows Directory Listing Instead of App

**Cause:** Default document not configured

**Solution:**
1. In IIS Manager, select your site
2. Double-click **Default Document**
3. Ensure `index.html` is in the list and **Enabled**
4. If not, click **Add** and enter `index.html`

---

### Issue: Cannot Access IIS from Another Computer

**Cause:** Firewall or binding configuration

**Solution:**
1. **Check Windows Firewall:**
   - Open **Windows Defender Firewall**
   - Click **Allow an app through firewall**
   - Ensure **World Wide Web Services (HTTP)** is checked

2. **Update IIS Binding:**
   - In IIS Manager, select your site
   - Click **Bindings** in right panel
   - Edit binding to use specific IP or all IPs
   - If using hostname, add it to other computers' hosts file

---

### Issue: .NET API Not Responding

**Cause:** API not running or port conflict

**Solution:**
1. Check API is running: `netstat -ano | findstr :5000`
2. If nothing shows, start the API: `dotnet run`
3. If port is in use, change API port or kill the process
4. Update `.env.local` in frontend if you change the port
5. Rebuild frontend after .env changes

---

### Issue: Login Not Working

**Cause:** API endpoint not implemented or incorrect credentials

**Solution:**
1. Verify `/api/auth/login` endpoint exists in your .NET API
2. Check endpoint accepts POST with JSON body:
   ```json
   {
     "username": "test",
     "password": "password123"
   }
   ```
3. Verify it returns:
   ```json
   {
     "token": "jwt-token-here",
     "username": "test",
     "email": "test@example.com"
   }
   ```
4. Check browser Network tab for actual request/response

---

## Production Considerations

### Security Checklist

- [ ] Change default credentials
- [ ] Use HTTPS in production (not HTTP)
- [ ] Configure proper CORS (don't use wildcard `*` in production)
- [ ] Implement proper JWT token expiration
- [ ] Use environment-specific API URLs
- [ ] Enable IIS request filtering
- [ ] Keep Node.js and npm packages updated

### Performance Optimization

1. **Enable IIS Compression:**
   - In IIS Manager → Your Site → Compression
   - Enable both static and dynamic compression

2. **Set Cache Headers:**
   - Configure browser caching for static assets
   - Add cache rules in web.config

3. **Use Production Build:**
   - Always use `npm run build` for production
   - Never run `npm run dev` in production

### Updating the Application

When you make changes to the frontend:

```bash
# 1. Build the updated version
cd C:\Projects\epsilon-bus-frontend
npm run build

# 2. Stop IIS site
# In IIS Manager: Stop the site

# 3. Copy new files
xcopy /E /I /Y dist C:\inetpub\wwwroot\epsilon-bus-frontend

# 4. Start IIS site
# In IIS Manager: Start the site
```

---

## Quick Reference Commands

### Development
```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Start .NET API
cd C:\Path\To\API
dotnet run
```

### Production Build
```bash
# Build frontend
npm run build

# Copy to IIS
xcopy /E /I /Y dist C:\inetpub\wwwroot\epsilon-bus-frontend

# Restart IIS
iisreset
```

### Verification
```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check what's running on port 5000 (API)
netstat -ano | findstr :5000

# Check what's running on port 80 (IIS)
netstat -ano | findstr :80
```

---

## Support Resources

- **Vite Documentation:** https://vitejs.dev/
- **React Documentation:** https://react.dev/
- **IIS Documentation:** https://docs.microsoft.com/en-us/iis/
- **ASP.NET Core CORS:** https://docs.microsoft.com/en-us/aspnet/core/security/cors

---

## Next Steps After Deployment

1. **Create User Accounts:** Set up authentication in your .NET API
2. **Implement CRUD Operations:** Add Company, Employee, and Booking management
3. **Add More Pages:** Extend the dashboard with actual functionality
4. **Setup Database Migrations:** Ensure SQL Server schema matches your models
5. **Testing:** Test all features thoroughly before production use
6. **Documentation:** Document your API endpoints and business logic

---

**Congratulations!** You now have a complete deployment guide for your Epsilon Bus Management frontend application.
