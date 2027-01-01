// The site version, shown in every footer. Bump it with each release and add a
// line to CHANGELOG.md: patch = fixes and wording, minor = new content or
// features, major = a redesign. Also update the ?v= number on the assets/ links in
// each page, so returning visitors get the new files instead of saved copies.
window.SITE_VERSION = '2.5.7';
// Archived releases, each kept in versions/<number>/.
window.OLD_VERSIONS = ['1.9.5', '1.9.0', '1.8.0', '1.7.0', '1.6.0', '1.5.0', '1.4.0', '1.3.0', '1.2.0', '1.1.0', '1.0.0'];
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-version]').forEach(el => { el.textContent = 'Version ' + window.SITE_VERSION; });
  document.querySelectorAll('[data-old-versions]').forEach(el => {
    el.innerHTML = window.OLD_VERSIONS.map(v => `<a href="versions/${v}/">${v}</a>`).join(' ');
  });
});
