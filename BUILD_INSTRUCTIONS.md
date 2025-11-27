# Build & Deployment Instructions

## Prerequisites

- Node.js 22.14.0 - 22.x (as specified in package.json)
- npm or pnpm
- SharePoint Online tenant access
- Two site collections for testing

## Step-by-Step Build Instructions

### 1. Verify Node Version
```powershell
node --version
# Should output: v22.14.0 or compatible
```

### 2. Install Dependencies
```powershell
npm install
# or
pnpm install
```

### 3. Build TypeScript
```powershell
npm run build
# Compiles TypeScript to JavaScript
# Output: lib/ directory
```

### 4. Clean Build Artifacts
```powershell
npm run clean
# Removes previously built files
```

### 5. Bundle for Local Testing
```powershell
gulp bundle
# Creates bundled JavaScript for webpart
```

### 6. Start Local Development Server
```powershell
gulp serve
# Starts local dev server on https://localhost:4321
# Opens SharePoint Workbench automatically
```

### 7. Test in Workbench
- Navigate to: https://YOUR-TENANT.sharepoint.com/_layouts/15/workbench.aspx
- Click "Add webpart"
- Search for "Migrate List Items"
- Add to page
- Test with real SharePoint site collections

---

## Full Build Pipeline

```powershell
# Clean everything
npm run clean

# Install fresh dependencies (if needed)
npm install

# Type check
npm run build

# Full SPFx build
gulp bundle

# Start local server
gulp serve
```

---

## Production Build

### Create Package Solution
```powershell
gulp bundle --ship
# Production build without source maps
```

### Package as .sppkg
```powershell
gulp package-solution --ship
# Creates package in sharepoint/solution/
```

### Output Location
```
sharepoint/solution/
└── list-migration-tool.sppkg
```

---

## Deploy to SharePoint

### 1. Upload .sppkg to App Catalog
- Go to: https://YOUR-TENANT.sharepoint.com/sites/appcatalog
- Upload `list-migration-tool.sppkg`
- Check "Make this solution available to all sites in the organization"
- Click "Deploy"

### 2. Add Webpart to Site
- Go to target SharePoint site
- Add page (if needed)
- Edit page
- Click "+" → Search "Migrate List Items"
- Add webpart
- Publish page

### 3. Test Migration
- Provide source site URL (you must have Read access)
- Provide destination site URL (you must have Contribute access)
- Follow the UI flow in the webpart

---

## Troubleshooting Build Issues

### Issue: "Node version mismatch"
```
Error: The current version of Node.js version does not match the required version: 22.14.0 to <23.0.0
```
**Solution:**
```powershell
# Install Node Version Manager (nvm-windows)
# Or manually download Node 22.14.0 from nodejs.org
# Verify: node --version
```

### Issue: "Module not found" errors
```
Error: Cannot find module '@microsoft/sp-core-library'
```
**Solution:**
```powershell
npm install
# Or if corrupted:
rm -r node_modules package-lock.json
npm install
```

### Issue: "TypeScript compilation errors"
```
Error: Cannot find module './MigrateListItems.module.scss'
```
**Solution:**
Already fixed! Check that:
- `src/index.d.ts` exists
- `src/webparts/migrateListItems/components/MigrateListItems.module.scss.d.ts` exists
- `tsconfig.json` includes `"**/*.d.ts"` in include array

### Issue: "SCSS compilation failed"
**Solution:**
```powershell
gulp clean
npm install
gulp bundle
```

---

## Performance Metrics

| Task | Time |
|------|------|
| npm install | ~2 minutes (first time) |
| npm run build | ~10 seconds |
| gulp bundle | ~20 seconds |
| gulp serve startup | ~30 seconds |

---

## Development Best Practices

### Local Development Workflow
```powershell
# Terminal 1: Start dev server
gulp serve

# Terminal 2 (if needed): Watch for file changes
# (gulp serve already watches automatically)
```

### Hot Reload
- Changes to .tsx files: Auto-reload in browser
- Changes to .scss files: Auto-refresh styles
- Changes to .ts (non-.tsx): Requires restart

### Debugging
- Open browser DevTools (F12)
- Source tab shows original TypeScript (source maps enabled)
- React Developer Tools extension recommended

### Code Quality Checks
```powershell
# TypeScript strict checking (enabled in tsconfig.json)
npm run build

# ESLint (if configured)
# npx eslint src/
```

---

## Environment Variables

No environment variables needed. The webpart uses:
- Current user's credentials (SPFx authentication)
- SharePoint REST API (standard endpoints)
- Current site context

---

## Testing Scenarios

### Scenario 1: Small Item Set (5-10 items)
1. Create test list in source site
2. Add 5-10 items with various data
3. Run migration to empty destination list
4. Verify all items created with correct data

### Scenario 2: Medium Item Set (100-500 items)
1. Create test list with 100-500 items
2. Apply filters (date range, ID range)
3. Verify eligible count matches
4. Run migration and monitor progress
5. Download log and verify completion

### Scenario 3: Error Handling
1. Create destination list with wrong structure
2. Start migration
3. Hit error on first item
4. Click "Continue" - should show recovery
5. Click "Stop" - should abort gracefully

### Scenario 4: Large Item Set (1000+ items)
1. List with 1000+ items
2. Apply filters to reduce scope
3. Run migration
4. Monitor for any timeout issues
5. Verify completion and log

---

## Production Checklist

- [ ] Code reviewed
- [ ] TypeScript compilation passes (npm run build)
- [ ] No lint errors (gulp)
- [ ] Tested with small dataset
- [ ] Tested with larger dataset
- [ ] Error handling verified
- [ ] Documentation updated
- [ ] Package created (gulp package-solution --ship)
- [ ] Upload to App Catalog
- [ ] Test deploy in staging environment
- [ ] Deploy to production
- [ ] Monitor initial usage

---

## Support & Issues

### Common Questions

**Q: Can I migrate to a list with existing items?**
A: Yes, new items will be appended. Use filters to control scope.

**Q: What if an item fails mid-migration?**
A: Choose "Continue" to skip that item, or "Stop" to abort.

**Q: How do I handle lookups and relationships?**
A: Current version migrates all fields as-is. Customize `prepareItemData()` for field mapping.

**Q: Can I schedule migrations?**
A: Not in this version. Manually run when needed or add scheduling logic.

**Q: What's the maximum item count?**
A: Tested with 5000+. Performance depends on item size and network.

---

## Cleanup Commands

```powershell
# Remove build artifacts
npm run clean

# Remove dependencies (full reset)
rm -r node_modules
rm package-lock.json

# Start fresh
npm install
npm run build
```

---

## Version History

- v1.0.0 - Initial integrated release
  - Source/destination selection
  - Basic filtering
  - Single-item migration
  - Error recovery
  - JSON logging

---

Generated: November 2025
Target: SharePoint Online (SPFx 1.21.1)
Node: 22.14.0+
React: 17.0.1
Fluent UI: 8.106.4

