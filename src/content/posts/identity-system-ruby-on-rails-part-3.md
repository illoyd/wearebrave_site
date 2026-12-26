---
title: "Creating an Identity System with Ruby on Rails examples - Part 3"
pubDatetime: 2025-08-01T04:59:00Z
description: "Data models for giving every way of identifying a person (email, phone, OIDC subject, token) equal importance, with Ruby on Rails examples."
tags:
  - identity
  - ruby-on-rails
  - security
---

This is part 3 of the exploration into creating a robust and future-ready identity system with Ruby on Rails as the example framework. This series reflects lessons learned through trial, error, and eventually success - especially around privacy, data modelling, and performance in real-world identity implementations. My lessons learned:

- Don’t reinvent the wheel, use Open ID Connect (OIDC) and pick a relevant profile
- Pick one trusted identity provider (an IDP) to start with
- Make anything that can identity the user (or person) be of equal importance
- Support multiple contact methods

In [parts 1 and 2](/posts/identity-system-ruby-on-rails-parts-1-2/) we discussed the rationale for adopting Open ID Connect (OIDC) and selecting a (first!) identity provider (IDP). This part will explore the actual data models needed, with a few excerpts from a real-world running app.

In this example system, I use `Person` instead of `User` to reflect the fact that a person might interact with multiple systems or roles, not just sign in. You can adapt this to your domain language as needed.

## Part 3. Equal opportunity identity

The ‘traditional’ user authentication solution requires a username and a password. The username can be an email or a phone number, of course. This set-up has served well for the past few decades, but as we all know, passwords are hard to do right. For a while, password complexity rules were de rigour - and there is (of course) a great [XKCD on the why that’s awful](https://xkcd.com/936/).

When we use something like an IDP fronted by OIDC, we can push the authentication details into the IDP. This separation of concerns lets our app focus on delivering business value, while the OIDC & IDP system can focus on being as secure as possible. Additionally, the IDP and OIDC can be upgraded to the latest security configurations, supporting multiple credentials and authentication regimes such as password-less via email or other OTP, multi-factor OTP with an authenticator app, and even the new-ish Secure Key designs. All of which is transparent to our app.

This comes with some complexity trade-off, however, especially when we begin to support multiple IDPs. We need a way to merge the identities together. A single user can no longer be only identified by a single username, or email, or phone number. The user can be identified through all of those pieces of identity, as well as new identities specific to OIDC and the IDP.

I like to call these pieces of authentication as an `Identity`. You can use `Identifier` as well, if it suits your business domain. These `Identities` encapsulate specific ways to uniquely identify the individual `User`. This design assumes each `Identity` is uniquely associated with a single `Person`. That means identities like emails or phone numbers must not be shared between users - something to account for in both design and validation.

### Terrible Code Example

This kind of (very rough - please don’t do this for the obvious security issues) model will not scale.

```ruby
class Person < ApplicationRecord
    attribute :username
    attribute :password
end
```

There is no way to easily link multiple pieces of identity information together to uniquely identify the User. It also assumes that a User must have one and only one username, which must be one email or one phone number.

### Better Code Example

This example you can actually use. In this example, we’re using `Person` instead of `User`, and this assumes Postgres as the database for the `:jsonb` type.

```ruby
# == Schema Information
#
# Table name: people
#
#  id                                 :bigint           not null, primary key
#  created_at                         :datetime         not null
#  updated_at                         :datetime         not null
#
class Person < ApplicationRecord
  has_many :identities, dependent: :destroy
end

# == Schema Information
#
# Table name: identities
#
#  id         :bigint           not null, primary key
#  type       :string           not null
#  provider   :string           not null
#  uid        :text             not null
#  person_id  :bigint           not null
#  issued_at  :datetime
#  expires_at :datetime
#  raw_info   :jsonb
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_identities_on_expires_at        (expires_at)
#  index_identities_on_person_id         (person_id)
#  index_identities_on_provider          (provider)
#  index_identities_on_provider_and_uid  (provider,uid) UNIQUE
#  index_identities_on_type              (type)
#  index_identities_on_uid               (uid)
#
class Identity < ApplicationRecord
  validates :provider, presence: true
  validates :uid, presence: true, uniqueness: { scope: :provider }
  encrypts :uid
  belongs_to :person
end
```

The `User` model is straightforward with many identities. The `Identity` model is now doing the heavy lifting. Let’s walk through each of the key attributes:

- `type`: we’re using polymorphic types here; a `:delegated_type` approach could be used instead
- `provider`: who is providing this identity - for an email, this would be `email`; for an OIDC IDP, this would be the issuer (`iss`) of the OIDC token
- `uid`: the unique identifier from the `provider` - for an email, this would be the actual email address; for an OIDC IDP, this would be the subject (`sub`) of the OIDC token
- `issued_at` and `expires_at`: handy for anything that is time bound, which we’ll come to later
- `raw_info`: a store of everything we know about the identity, which can be further customised by the implementing types

Be cautious: the uid field may contain personally identifiable information (PII) like emails or phone numbers. Always encrypt sensitive fields, especially if you plan to store OIDC access tokens or refresh tokens.

UID must be unique to a provider. This uniqueness constraint (provider + uid) ensures no accidental duplication, even across social logins and OIDC identities.

### Implementing Email & Phone Number

How would implementing models look? Here are examples for email and phone number. We can add further validation logic for the UID field to validate that they are, in fact, emails and phone numbers.

```ruby
class Email < Identity
  attribute :provider, default: "email"
  validates :provider, inclusion: { in: %w[email] }

  normalizes :uid, with: -> { _1.strip.downcase }

  def email = self.uid
end

class PhoneNumber < Identity
  attribute :provider, default: "phone_number"
  validates :provider, inclusion: { in: %w[phone_number] }

  normalizes :uid, with: -> { _1.strip.downcase }

  def phone_number = self.uid
end
```

And let’s update the `Identity` to make it easier to search by identity types.

```ruby
class Identity < ApplicationRecord
  validates :provider, presence: true

  validates :uid, presence: true, uniqueness: { scope: :provider }
  encrypts :uid

  belongs_to :person

  scope :emails, -> { where(type: "Email") }
  scope :phone_numbers, -> { where(type: "PhoneNumber") }
end
```

Now, we can easily find any `User` based on his or her `Email` or `PhoneNumber`:

```ruby
Identity.find_by( provider: "email", uid: "ian@example.com" ).person
```

Dead simple!

### What about subjects?

OIDC introduces the ‘issuer’ and the ’subject’ as the unique ID for a given user; of course, some OIDC-like providers use a different name, so check your documentation. The issuer-subject pair is guaranteed to be unique, but you may have subject collisions between issuers. When we create `Identity` records, we need to include both the issuer (as the provider) and the subject (as the uid).

For example, a Github token might give the following details:

- iss: https://token.actions.githubusercontent.com
- sub: illoyd

which can be used to identify me, when using GitHub as an IDP.

```ruby
class OidcSubject < Identity
  normalizes :uid, with: -> { _1.strip }
end
```

All the heavy lifting is done by the Identity. Finding the user/person from the IDP subject is trivial.

```ruby
Identity.find_by( provider: "https://token.actions.githubusercontent.com",
uid: "illoyd" ).person
```

### What about tokens?

Additionally, many OIDC providers use JSON Web Tokens (JWTs), which can include an issued timestamp and an expired timestamp. (Technically, there is a third timestamp, not-before, but I am leaving it out for our demonstration purposes here.) JWTs provide certain guarantees that the data has not been tampered with. Additionally, these tokens can often be submitted back to the IDP to take action on behalf of the signed-in user (as a form of delegated authorisation).

How would this look as a model?

```ruby
class AccessToken < Identity
  def issued? = self.issued_at&.past?.presence || true

  def expired? = self.expires_at&.past?.presence || false

  def fresh? = issued? && !expired?
end
```

Since it inherits from Identity, most of the heavy work has already been handled. This just includes some additional logic for selecting fresh tokens. OIDC Refresh Tokens and Identity Tokens can be stored the same way, as new identities attached to the user.

A bonus from adding these OIDC Tokens as Identities - we can now reference these Tokens to perform actions on behalf of the user, if allowed by the IDP!

Always encrypt tokens. They often grant delegated access and should be treated with the same care as passwords or API keys!

## Identity quick glance

We have created several identity types in this example, each of which can uniquely identity a person.

| Type        | Provider                | UID (example)     |
| ----------- | ----------------------- | ----------------- |
| Email       | email                   | jane@example.com  |
| PhoneNumber | phone_number            | +61412345678      |
| OidcSubject | https://idp.example.com | abc123-subject-id |
| AccessToken | https://idp.example.com | `"<JWT string>"`  |

## Next up

This post has gone deep into the data models for using multiple identities for a user or person.

In Part 4, we’ll connect these identity records to a real authentication flow using OmniAuth in Rails. We’ll also explore Pushed Authorization Requests (PAR) as part of applying FAPI-compliant OIDC security.
