# Quick Start Guide - SPFx List Migration Tool

## Files Created/Modified

### New Service Files
```
src/webparts/migrateListItems/
├── services/
│   ├── SharePointListService.ts         (REST API wrapper)
│   └── CamlBuilder.ts                   (Query builder)
```

### New Component Files
```
src/webparts/migrateListItems/
├── components/
│   ├── types/
│   │   └── MigrationTypes.ts            (All interfaces)
│   ├── SourceSelector.tsx               (Source UI panel)
│   ├── DestinationSelector.tsx          (Destination UI panel)
│   ├── MigrationRunner.tsx              (Execution & progress)
│   ├── LogViewer.tsx                    (Log display)
│   ├── MigrateListItems.tsx             (Main container - UPDATED)
│   ├── IMigrateListItemsProps.ts        (Props - UPDATED)
│   ├── MigrateListItems.module.scss     (Styles - UPDATED)
│   └── MigrateListItems.module.scss.d.ts (Type declarations)
```

### Updated WebPart Files
```
src/webparts/migrateListItems/
├── MigrateListItemsWebPart.ts           (httpClient prop added)
```

### Config Files Updated
```
tsconfig.json                             (ES2015 + d.ts support)
package.json                              (Dependencies verified)
```

### New Type Declaration
```
src/index.d.ts                            (SCSS module declarations)
```

---

## Component Data Flow

```
MigrateListItems (Main Container)
├─ SourceSelector
│  └─ Emit: sourceUrl, selectedList, filters
├─ DestinationSelector
│  └─ Emit: destinationUrl, selectedDestList
├─ MigrationRunner
│  ├─ Use: Both selections + filters
│  └─ Emit: migration events (start/stop/continue)
└─ LogViewer
   └─ Display: migrationLogs array
```

---

## Testing Checklist

- [ ] `npm install` - Install dependencies
- [ ] `npm run build` - Verify TypeScript compilation
- [ ] `gulp clean && gulp bundle` - Build SPFx bundle
- [ ] `gulp serve` - Local dev server
- [ ] Enter valid SharePoint Online site URLs
- [ ] Load and select lists from source
- [ ] Apply optional filters
- [ ] Verify eligible item count
- [ ] Start migration with a small test set (5-10 items)
- [ ] Verify progress bar updates
- [ ] Check log viewer for results
- [ ] Download JSON log file

---

## REST API Requirements

The webpart requires the authenticated user to have:
- **Source Site**: Read permission (list items)
- **Destination Site**: Contribute/Edit permission (create items)
- Cross-site access within same tenant

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Invalid URL | Show error message, disable Load button |
| No lists found | Dropdown empty, show message |
| Item creation fails | Log error, prompt Continue/Stop |
| Network timeout | Catch and display error message |
| User clicks Stop | Abort loop, show current progress |

---

## Performance Notes

- Processes items one at a time (not parallel) for reliability
- Supports up to 5000 items per request (configurable)
- Real-time UI updates on each item completion
- JSON log file can be large (100+ KB for 1000+ items)

---

## Common Customizations

### To change system fields excluded from migration
Edit `MigrateListItems.tsx` → `prepareItemData()` method

### To add more filters
1. Update `IMigrationFilter` in `MigrationTypes.ts`
2. Add UI inputs in `SourceSelector.tsx`
3. Update filter building in `SharePointListService.ts`

### To batch items instead of one-by-one
Modify the loop in `startMigration()` method

### To support field mapping
Add mapping logic in `prepareItemData()` before item creation

---

## Troubleshooting

**SCSS import errors?**
- Verify `MigrateListItems.module.scss.d.ts` exists
- Check tsconfig.json includes `"**/*.d.ts"`

**Components not rendering?**
- Verify `httpClient` is passed from WebPart context
- Check browser console for React errors

**SharePoint API calls failing?**
- Confirm user has proper permissions
- Verify URLs are correct (no trailing slashes)
- Check Network tab in DevTools for actual API errors

---

## Architecture Benefits

✅ Modular components (easy to test and reuse)  
✅ Centralized service layer (testable logic)  
✅ Type-safe with full TypeScript  
✅ Fluent UI v8 (consistent with SharePoint)  
✅ No external dependencies (only Microsoft packages)  
✅ Proper error boundaries and messages  
✅ Scalable to large item counts  

