import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';

const selectAuditState = (state: RootState) => state.audit;

export const selectAuditLogs = createSelector(
	selectAuditState,
	(auditState) => auditState.auditLogs
);

export const selectAuditLoading = createSelector(
	selectAuditState,
	(auditState) => auditState.loading
);

export const selectAuditError = createSelector(
	selectAuditState,
	(auditState) => auditState.error
);

export const selectAuditPagination = createSelector(
	selectAuditState,
	(auditState) => auditState.pagination
);

export const selectAuditLogsByModule = createSelector(
	[selectAuditLogs, (_, module: string) => module],
	(auditLogs, module) => auditLogs.filter(log => log.module === module)
);

export const selectRecentAuditLogs = createSelector(
	[selectAuditLogs, (_, limit: number = 10) => limit],
	(auditLogs, limit) => auditLogs.slice(0, limit)
); 