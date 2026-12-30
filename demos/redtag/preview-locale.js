// Dev preview only (generated from locales/en.lua). Not shipped.
window.PREVIEW_UI = {"ago_now":"just now","inspector":"Inspector","locked_note":"Locked out - this equipment stays out of service until it is repaired.","step_hint_tagged":"Fault reported","undiagnosed_hint":"Something is off with this equipment. Diagnose it to find out what.","verify":"Verify & Reopen","ago_day":"%d d ago","theme":"Theme","reject":"Reject Repair","product":"RED TAG","step_repair":"Repair","lift_locked_title":"LOCKED OUT","progress_diagnose":"Diagnosing","lifecycle":"Lifecycle","ago_min":"%d min ago","status_REPAIR_IN_PROGRESS":"REPAIR IN PROGRESS","rejections":"rejections","apply_tag":"Apply Red Tag","theme_blueprint":"Blueprint","billing_note_inspector":"Zelus Billing is active: reopening invoices %s to the inspector who verifies it.","rejected_banner":"Rejected by inspector","stamp_OPERATIONAL":"REOPENED","none":"Unassigned","status_OPERATIONAL":"OPERATIONAL","step_diagnose":"Diagnosis","close":"Close","brand":"ZELUS","confirm_reject":"Send Back to Repair","difficulty_heavy":"Heavy","step_hint_repair":"Technician on it","difficulty_light":"Light","reject_placeholder":"What still needs fixing?","step_hint_reopened":"Back in service","confirm_tag":"Apply Tag","lift_running":"Lift cycle running","technician":"Technician","no_access_note":"Your job cannot act on this case.","presets":"Fault","wait_accept_note":"Waiting for a maintenance technician to accept the job.","case":"Case","theme_minimal":"Minimal","fully_operational":"Fully operational","act_TAG":"Red tag applied","act_REJECT":"Repair rejected","theme_industrial":"Industrial","in_service":"IN SERVICE","act_ADMIN":"Admin override","cancel":"Cancel","accept":"Accept Job","reject_label":"Rejection reason","repair_cost":"Repair cost","sound":"Sound","apply_tag_hint":"Lock out this equipment until it is repaired.","cancel_hint":"Press X to cancel","act_REPAIRED":"Repaired and reopened","status_OUT_OF_SERVICE":"OUT OF SERVICE","act_ACCEPT":"Job accepted","operational_hint":"This equipment is in service. If you find a fault, apply a red tag to lock it out.","theme_tactical":"Tactical","plate_hint_target":"Target the equipment to inspect","reported_by":"Tagged by","step_hint_diagnose":"Find the fault","step_reopened":"Reopened","act_INVOICE":"Invoice issued","act_RELEASE":"Claim auto-released","act_INVOICE_PENDING":"Invoice queued (payer offline)","operate":"Operate Lift","do_not_operate":"DO NOT OPERATE","stamp_AWAITING_INSPECTION":"AWAITING INSPECTION","stamp_REPAIR_IN_PROGRESS":"REPAIR IN PROGRESS","repair_difficulty":"Difficulty","wait_inspector_note":"Waiting for an authorized inspector.","inspect_title":"Equipment","step_tagged":"Tagged","ago_hour":"%d h ago","progress_repair":"Repairing","diagnosed":"Diagnosis: %s. %s","status_AWAITING_INSPECTION":"AWAITING INSPECTION","diagnosed_fault":"Diagnosed fault","history":"Case history","diagnose":"Diagnose Equipment","opened":"Opened","progress_tag":"Applying red tag","invoice":"Invoice","billing_note_society":"Zelus Billing cannot invoice a society, so no invoice will be issued on reopening (see config.lua).","no_history":"Nothing recorded yet","self_verify_note":"You carried out this repair - another authorized person must inspect it.","no_open_case":"No open case","billing_note_owner":"Zelus Billing is active: reopening invoices %s to %s, the owner of this building.","issue":"Reported fault","fault_placeholder":"Describe what is wrong...","billing_note":"Zelus Billing is active: reopening invoices %s to %s, who applied the tag.","wait_tech_note":"Waiting for the assigned technician to finish the repair.","do_not_operate_until":"DO NOT OPERATE UNTIL VERIFIED","start_repair":"Start Repair","act_VERIFY":"Verified and reopened","fault_label":"Fault description","by":"by","stamp_OUT_OF_SERVICE":"OUT OF SERVICE","plate_hint_key":"[%s] Inspect","billing_note_invalid":"No invoice will be issued: this equipment has an invalid billing payer in config.lua.","status":"Status","difficulty_medium":"Medium","status_TEMPORARY_FIX":"TEMPORARY FIX","status_NEEDS_SERVICE":"NEEDS PROPER SERVICE","stamp_TEMPORARY_FIX":"TEMPORARY FIX","stamp_NEEDS_SERVICE":"NEEDS PROPER SERVICE"};


if (window.PREVIEW_UI) {
  Object.assign(window.PREVIEW_UI, {
    status_FAULT_FOUND: 'FAULT FOUND',
    status_TEMPORARY_FIX: 'TEMPORARY FIX',
    status_NEEDS_SERVICE: 'NEEDS SERVICE',
    stamp_TEMPORARY_FIX: 'TEMPORARY FIX',
    stamp_NEEDS_SERVICE: 'NEEDS PROPER SERVICE',
    service_recommended: 'Service recommended',
    last_serviced: 'Last serviced',
    no_service: 'No service recorded',
    temp_fix: 'Temporary Fix',
    progress_temp_fix: 'Applying a temporary fix',
    temp_fix_note: 'Temporary fix: the equipment runs at low condition until a technician services it properly.',
    temp_fix_done: 'Temporary fix applied to %s. Condition is low until a technician services it properly.',
    difficulty_low: 'Low difficulty',
    difficulty_medium: 'Medium difficulty',
    difficulty_high: 'High difficulty',
    act_TEMP_FIX: 'Temporary fix',
    act_RELAPSE: 'Failed again after temporary fix',
    act_RELEASE: 'Claim auto-released',
    act_INVOICE_PENDING: 'Invoice queued (payer offline)',
    billing_note_owner: 'Zelus Billing is active: reopening invoices %s to %s, the owner of this building.',
  });
}
