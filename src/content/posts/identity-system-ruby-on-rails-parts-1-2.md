---
title: "Creating an Identity System with Ruby on Rails examples - Parts 1 & 2"
pubDatetime: 2025-07-31T02:17:00Z
description: "Why to build on OpenID Connect with a FAPI profile, and how to choose a first identity provider."
tags:
  - identity
  - ruby-on-rails
  - security
---

Building a secure identity system is one of those things that’s critical to get right, but never appreciated by end users. When done well, no one notices it. When done poorly, it’s a security and UX nightmare. Over the past year, I’ve implemented identity systems for three different Rails apps in financial services. Here’s how I approach building fast, secure identity layers that support flexibility, future extensibility, and real-world edge cases.

1. Don’t reinvent the wheel, use Open ID Connect (OIDC) and pick a relevant profile
2. Pick one trusted identity provider (an IDP) to start with
3. Make anything that can identity the user (or person) be of equal importance
4. Support multiple contact methods

This will be in several parts as it's a lot to take in!

Parts 1 and 2 (here) will focus on the business and security side of the equation - why OIDC, and picking your starter IDP. In [Part 3](/posts/identity-system-ruby-on-rails-part-3/) and Part 4, we’ll dive into the actual models needed, plus some examples of how the flows fit together using Ruby on Rails 8. We’ll also update an OmniAuth strategy to support Pushed Authentication Requests (PAR) - a critical feature of FAPI.

## Part 1. Use OIDC

[Open ID Connect](https://openid.net/developers/discover-openid-and-openid-connect/) has evolved since its early days, starting as OAuth2. Today, it provides a (relatively) stable set of flows for authenticating a user against credentials held in a trusted identity provider. Similar solutions are Security Assertion Markup Language (SAML) and Lightweight Directory Access Protocol (LDAP, with something like OIDC or SAML in front), but I find the OIDC flows to be more intuitive and simpler to use, and more and more IDPs are supporting OIDC (although not all are free - the [SSO Tax!](https://sso.tax)).

OIDC itself continues to add new profiles for additional features, as well as deprecating some older flows which are now considered less secure. The [OAuth 2.0 Threat Model](https://datatracker.ietf.org/doc/html/rfc6819) has some great insights. The [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) is also a great resource.

The baseline OIDC, taking into consideration the security deprecations, is fairly robust. To boost security, consider the [Financial-Grade API (FAPI) specifications](https://openid.net/wg/fapi/specifications/). While the name implies it’s just for finance, the considerations are valid for any industry or sector. I would recommend applying the FAPI specifications whenever you can, but as they are far more restrictive not all IDPs support them. You may also find you have to modify software libraries to apply the enhanced security flows, too.

So, I generally assume applying the enhanced security of FAPI, and only falling back to the OIDC baselines if needed because the IDP does not support it.

### Side note: Authn vs Authz

Authn is the process of comparing a user’s given credentials to what we know about them in a trusted manner. All this does is say ‘yup, that’s our guy’.

Authz is the typical next step which proves the user can do what they say they can do.

These two get conflated, especially in OIDC which authenticates the user and then includes things like scopes for authorisation. Some IDPs, like [SecureAuth CIAM](https://www.secureauth.com/solutions/customer-identity-access-management/overview/) (formerly Cloudentity), include a whole suite of tools for managing both authn and authz. Other tools like Authlete only support authz. Social IDPs really only handle authn. Ideally, we’ll pick a platform that can help with both authn and authz, but that is a business decision.

## Part 2. Pick a trusted IDP

Why? It's a (general) standard that can be re-used across several different identity providers. The most well known would be Google, Facebook, etc., but you can easily bring your own identity provider with [Keycloak](https://www.keycloak.org), or pick up a managed IDP like [Kinde](https://kinde.com/r?kinde_ref=8c76dc4678bc95af) or [Auth0](https://auth0.com). Your app relies on the IDP of choice using the OIDC protocol. You can add or swap IDPs if you ever need (with some caveats about password portability, but we’ll come to that later).

Not all IDPs are the same of course. They come in a few flavours:

**A. Social** - these are your Googles and Facebooks which provide a single IDP source. Your app will need to configure itself for each of these individually, and perform the identity merging. Nonetheless, these are the most ubiquitous providers out there since just about everyone will have at least one of these. If using these, be aware of the potential security implications - these can be useful for general retail apps, but anything requiring higher security may want another option.

**B. BYO IDP** - [Keycloak](https://www.keycloak.org), [Gluu](https://gluu.org), and others give you the most configuration and options, but of course require you manage it all. Security patches are critical to apply timely, as well as configuring for security. Nothing beats the customisation, however, and you can often get some of the latest OIDC profiles quickly. This can be a great option if you have the team and expertise to manage it.

**C. Managed IDP** - there are a growing number of SaaS-based OIDC providers like [Kinde](https://kinde.com/r?kinde_ref=8c76dc4678bc95af), [Auth0](https://auth0.com), etc. These are great options for smaller teams who cannot afford to dedicate time to a self-hosted IDP. Again, not all are created equal - when evaluating, check current capabilities and roadmaps, and try to ensure the roadmap aligns to the OIDC security profiles you need. Also, check the cost. Let’s be real, the per-user cost of a managed IDP is a direct drag on profitability - customers will not see value in this service by itself, so you most be able to monetise your customer base more to offset the cost. Look for commercials that only pay for monthly active users (MAU), not all users, to help with the cost of dormant accounts, but check the definition of MAU!

Some IDPs can support multiple ’upstream IDPs’ - handling the identity de-duplication for you. These are especially handy for enterprise or multi-tenant solutions where your app may need to connect to multiple SSO systems provided by your client enterprises. If multi-tenant enterprise clients are in your roadmap, definitely consider this capability from [WorkOS](https://workos.com) or [Kinde](https://kinde.com/r?kinde_ref=8c76dc4678bc95af).

No matter which approach you use, create your own ‘living will’ - what to do when you need to leave that identity provider. We’ll build some defences into our app, but check for how to efficiently migrate users from one IDP to another, whether that’s from [Keycloak](https://www.keycloak.org) to [Kinde](https://kinde.com/r?kinde_ref=8c76dc4678bc95af) or from [Auth0](https://auth0.com) to [Gluu](https://gluu.org).

### Side note: Kinde

Personally, I really like the work that [Kinde](https://kinde.com/r?kinde_ref=8c76dc4678bc95af) is doing in this space. They do offer a multi-tenant ready IDP plus handle authentication and authorisation. I don’t work for them, but I have used them in two projects with good results; they also offer extras like feature flags, custom token claims, subscriptions via Stripe, etc. Check them out if you need an IDP for a web-first or mobile-first app that is cost effective and feature loaded.

## Next up

[Part 3](/posts/identity-system-ruby-on-rails-part-3/) & Part 4 will be in the next post(s) - depending on long they are!

Note: some links might include referral codes, but otherwise I’m not paid for anything here. These are just my thoughts on the topic, having handled end-user authentication and authorisation several times in the last year.

## Good References

- OpenID Connect Core Spec: [https://openid.net/specs/openid-connect-core-1_0.html](https://openid.net/specs/openid-connect-core-1_0.html)
- Financial-grade API (FAPI): [https://openid.net/wg/fapi/](https://openid.net/wg/fapi/)
- OAuth 2.0 Threat Model: [https://datatracker.ietf.org/doc/html/rfc6819](https://datatracker.ietf.org/doc/html/rfc6819)
- OWASP Authentication Cheat Sheet: [https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

## Some Providers

- Keycloak: [https://www.keycloak.org/](https://www.keycloak.org/)
- Kinde: [https://kinde.com/](https://kinde.com/)
- WorkOS: [https://workos.com/](https://workos.com/)
- Auth0: [https://auth0.com/](https://auth0.com/)
