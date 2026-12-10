/** Rutas de administración (solo rol admin). */
import { requireRole } from '../../core/guards.js';

export function registerAdminRoutes(router, { adminService }) {
  router.get('/api/admin/users', (ctx) => {
    requireRole(ctx.user, 'admin');
    return adminService.listUsers();
  });
  router.get('/api/admin/stats', (ctx) => {
    requireRole(ctx.user, 'admin');
    return adminService.stats();
  });
  router.put('/api/admin/users/:id', (ctx) => {
    adminService.changeRole(requireRole(ctx.user, 'admin'), ctx.params.id, ctx.body.role);
    return { ok: true };
  });
}
