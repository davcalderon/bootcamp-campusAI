/** Verificación pública de certificados. */
export function registerCertificateRoutes(router, { certificateService }) {
  router.get('/api/certificates/:code', (ctx) => certificateService.verify(ctx.params.code));
}
