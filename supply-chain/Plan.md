# Low Inventory Auto-Notification Plan

## Goal
Automatically notify manager users when any inventory item falls to 5 or below.

## Requirements
- Trigger automatically whenever inventory is created/updated and quantity crosses the low threshold.
- Send manager-facing message notifications for tracking and audit.
- Attempt email forwarding to managers when email is enabled/configured.
- Avoid alert spam on every update while quantity remains low.

## Design
1. Threshold configuration
- Add app.inventory.low-threshold in backend properties (default: 5).

2. Notification persistence
- Add a manager notification entity/table to store alerts with:
  - manager identity
  - inventory/product snapshot
  - quantity and threshold
  - email sent flag
  - read flag
  - created timestamp

3. Manager lookup
- Add repository query to fetch active users with role ROLE_MANAGER.

4. Notification service
- Create service that:
  - builds alert title/message
  - persists notifications for each manager
  - optionally sends email via JavaMailSender when enabled
  - logs send failures without breaking inventory save flow

5. Inventory trigger logic
- In InventoryService.save:
  - detect threshold crossing from above-threshold to low-threshold (or new low record)
  - invoke manager notification service only on crossing event

6. Notification API endpoints
- Add endpoints for manager inbox:
  - list notifications (all/unread)
  - unread count
  - mark notification as read

## Implementation Steps
- [x] Add new entity/repository/dto/service/controller for manager notifications.
- [x] Add active manager query to UserRepository.
- [x] Add threshold crossing logic to InventoryService.save.
- [x] Add optional email dependency and properties.
- [x] Update README with configuration and API usage.
- [x] Compile and verify endpoints + trigger behavior.

## Test Scenario
1. Login as admin.
2. Update any inventory record quantity from >5 to <=5.
3. Verify manager notifications endpoint returns new alert.
4. If email enabled and SMTP configured, verify manager receives email.
5. Update same item again while still <=5; verify no duplicate crossing alert.
6. Raise quantity above threshold and lower again; verify a new alert is generated.
