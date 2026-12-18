# Network setup status

## Current build
Network setup is not implemented. The app does not discover devices, log into a router, change DNS, block sites, enforce schedules, or manage the home network remotely. Dashboard fields remain unknown or unavailable. Do not treat the disabled setup buttons as working controls.

## Why the ZTE adapter is pending
“ZTE” identifies a vendor, not a common management interface. Capabilities depend on the exact router model, ISP-customized firmware, firmware revision, enabled management protocols and administrator permissions. This build intentionally contains no speculative ZTE API calls or authentication attempts.

## Details needed for hardware integration
When ready for a model-specific adapter, provide or inspect the router label and management page for model number, hardware revision, firmware/software version, ISP variant, and supported/documented management interface. Only use an authorized administrator account on a router you control. Never send a router password through chat or add it to renderer code. If reading configuration is needed, first try a vendor/ISP manual or official support document. Changes to DNS, DHCP or access policy require an explicit confirmation and a tested rollback plan.

## Safe integration path
1. Identify the model and firmware and verify documented management capability.
2. Implement a read-only adapter probe that reports identity and supported features, or an explicit unsupported status.
3. Test on a lab/authorized device before any household router.
4. Add a managed-gateway fallback if the router cannot enforce the required policies.
5. Only show an enforced/active state after the gateway confirms the policy and the app verifies the resulting configuration.

DNS filtering, if later enabled through a compatible resolver, cannot reliably identify every page when encrypted DNS, VPNs or other bypass paths are used. Actual screen-on time cannot be inferred from router traffic alone.
