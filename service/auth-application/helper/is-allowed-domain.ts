
/**
 * Check if the domain is in the allowed list of domains
 *
 * @param domain
 * @param allowedDomains
 * @returns true if the domain is in the allowed list of domains
 */
const isAllowedDomain = (domain: string, allowedDomains: Array<string>): boolean => {
  let foundMatchingOrigin = false;
  for (const allowedOriginDomain of allowedDomains) {
    if (typeof allowedOriginDomain !== 'string' ) break;
    if (domain.startsWith(`http://${allowedOriginDomain}`) === true) {
      foundMatchingOrigin = true;
      break;
    }
  }
  return foundMatchingOrigin;
}

export default isAllowedDomain;
