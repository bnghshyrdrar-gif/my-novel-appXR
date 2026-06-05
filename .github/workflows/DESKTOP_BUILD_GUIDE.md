# Novel Reader - Desktop Application Setup Guide

This document contains setup instructions for building and distributing the Novel Reader desktop application using Tauri.

## Prerequisites

Before you can build the desktop application, you need to install some tools on your system:

### Windows
1. **Rust** - Download and install from https://rustup.rs/
2. **Visual Studio Build Tools 2022** - Get the Community edition from https://visualstudio.microsoft.com/downloads/
   - During installation, select "Desktop development with C++" workload
   - This includes the required C++ build tools

### macOS
1. **Rust** - Install via Homebrew:
   ```bash
   brew install rustup
   rustup-init
   ```
2. **Xcode Command Line Tools** - Install via:
   ```bash
   xcode-select --install
   ```

### Linux
1. **Rust** - Download and install from https://rustup.rs/
2. **Development tools** - On Ubuntu/Debian:
   ```bash
   sudo apt-get install -y libssl-dev webkit2gtk-4.1 libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf
   ```

## Project Structure

```
novel-reader/
├── src/                    # React/TypeScript source
│   ├── components/
│   ├── App.tsx
│   ├── main.tsx
│   └── ...
├── src-tauri/             # Tauri backend (Rust)
│   ├── src/
│   │   └── main.rs
│   ├── Cargo.toml
│   ├── build.rs
│   └── tauri.conf.json
├── dist/                  # Built web app (generated)
├── package.json
├── vite.config.ts
└── tailwind.config.js
```

## Development Setup

### Step 1: Install Project Dependencies

```bash
npm install
```

This installs all Node.js dependencies including Tauri CLI and development tools.

### Step 2: Build the Web App

```bash
npm run build
```

This compiles the React/TypeScript application and outputs to the `dist/` folder.

### Step 3: Run Tauri in Development Mode

```bash
npm run tauri-dev
```

This command:
- Launches the Vite dev server for hot-reloading
- Compiles the Rust backend
- Opens the desktop application window
- Enables live reload when you change source files

**Note:** First build may take 5-10 minutes as Rust dependencies compile. Subsequent builds are faster.

## Building for Distribution

### Step 1: Build the Web App

```bash
npm run build
```

### Step 2: Build the Desktop Application

```bash
npm run tauri-build
```

This creates platform-specific installers in the `src-tauri/target/release/bundle/` directory.

### Output Files

After running `npm run tauri-build`, check for these files:

**Windows:**
- `.exe` installer: `src-tauri/target/release/bundle/msi/NovelReader_1.0.0_x64_en-US.msi`
- Portable `.exe`: `src-tauri/target/release/novel-reader.exe`

**macOS:**
- `.dmg` disk image: `src-tauri/target/release/bundle/dmg/NovelReader_1.0.0_x64.dmg`
- App bundle: `src-tauri/target/release/bundle/macos/NovelReader.app`

**Linux:**
- `.AppImage`: `src-tauri/target/release/bundle/appimage/novel-reader_1.0.0_amd64.AppImage`
- `.deb` package: `src-tauri/target/release/bundle/deb/novel-reader_1.0.0_amd64.deb`

## Usage After Installation

### On Windows
- Run the `.msi` installer to install the application
- Launch from Start Menu → "Novel Reader"
- Or run the portable `.exe` directly

### On macOS
- Double-click the `.dmg` file
- Drag "Novel Reader" to Applications folder
- Launch from Applications or Spotlight search

### On Linux
- Install `.deb`: `sudo dpkg -i novel-reader_1.0.0_amd64.deb`
- Or extract `.AppImage` and run directly

## Important Notes

1. **First Build Time**: The initial Tauri build can take 10-15 minutes as it compiles Rust dependencies. Subsequent builds are much faster.

2. **Platform-Specific Building**: You can only build installers for the platform you're running on. To build for multiple platforms, use CI/CD or run on each platform separately.

3. **Code Signing** (Optional, for distribution):
   - **Windows**: For production MSI signing, obtain a code-signing certificate
   - **macOS**: For notarization, register as an Apple Developer and set up signing identities
   - See `src-tauri/tauri.conf.json` configuration options

4. **Application Data**: 
   - Reading progress and favorites are stored in `localStorage` (browser storage)
   - On desktop, this data persists in: 
     - Windows: `%APPDATA%/com.novelreader.app`
     - macOS: `~/Library/Application Support/com.novelreader.app`
     - Linux: `~/.local/share/com.novelreader.app`

5. **Updating Configuration**:
   - App name/icon: Edit `src-tauri/tauri.conf.json`
   - Window size: Modify `windows[0]` in `tauri.conf.json`
   - Build options: Edit `build` section in `tauri.conf.json`

## Troubleshooting

### Windows
- **"cargo not found"**: Restart your terminal after installing Rust
- **"Visual Studio Build Tools not found"**: Ensure "Desktop development with C++" workload is installed
- **Long first build**: This is normal; Tauri bundles the webview runtime

### macOS
- **"xcode-select: command not found"**: Run `xcode-select --install`
- **Permission denied errors**: Ensure you have write access to the project directory

### Linux
- **Missing dependencies**: Re-run the development tools installation command for your distro
- **AppImage won't run**: Make executable: `chmod +x novel-reader_1.0.0_amd64.AppImage`

## Common Commands Reference

```bash
# Development
npm run tauri-dev           # Run in dev mode with hot reload

# Building
npm run build               # Build web app only
npm run tauri-build         # Build desktop app for current platform

# Utility
npm run lint                # Run ESLint
npm run typecheck           # Check TypeScript types
```

## Additional Resources

- **Tauri Docs**: https://tauri.app/v1/guides/
- **Tauri CLI**: https://tauri.app/v1/api/cli/
- **Rust Book**: https://doc.rust-lang.org/book/
- **Vite Docs**: https://vitejs.dev/

## Next Steps

1. Install the prerequisites for your platform (see Prerequisites section)
2. Run `npm install`
3. Run `npm run build`
4. Try development mode: `npm run tauri-dev`
5. When ready, build for distribution: `npm run tauri-build`

The built executable can then be distributed to users without requiring them to install Node.js or any development tools.
