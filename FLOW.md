# BBE Website Flow

How the BBE (Bless Bridal Events) website works, from a visitor's first look to a completed event. For setup and deployment, see [README.md](README.md).

There are two sides:

- **Public website:** anyone can browse and send a booking request. No account needed.
- **Admin dashboard (`/admin`):** BBE staff sign in to manage bookings and photo albums.

## 1. Overview

```mermaid
flowchart LR
    V["Visitor"] --> W["Public website"]
    W -->|"sends booking request"| DB[("Supabase database")]
    DB -->|"published albums"| W
    W -->|"after a booking is saved"| E["Resend emails"]
    E --> O["BBE inbox"]
    E --> C["Client inbox"]
    A["BBE admin"] --> D["Admin dashboard"]
    D <-->|"bookings and albums"| DB
```

## 2. Public pages

| Page | Address | What the visitor can do |
|---|---|---|
| Home | `/` | See past events, how it works, and a short summary of services |
| Services | `/services` | Compare the three services and two wedding packages in full, then book one |
| Book | `/book` | Send a booking request |
| FAQ | `/faq` | Read answers to common questions |
| Data Privacy Notice | `/privacy` | See how personal information is used |
| Terms and Conditions | `/terms` | Read the terms agreed to when booking |

**Home page order:** Hero → Our Previous Events → How It Works → Choose Your Service → Footer (contact details and social links)

```mermaid
flowchart TD
    H["Home"] -->|"Explore Services"| S["Services"]
    H -->|"open an album"| L["Full-screen album view"]
    H -->|"Book Now"| B["Book"]
    S -->|"Book a service or package"| BF["Book, that choice already selected"]
    S --> F["FAQ"]
    F -->|"Send a booking request"| B
    B -->|"links beside the consent checkbox"| P["Terms and Privacy Notice"]
```

The top menu and footer appear on every public page.

### Services and packages

| Name | Price |
|---|---|
| Full Service | Starts at ₱60,000 |
| Half Service | Starts at ₱40,000 |
| Customized Package | Price on request |
| Basic Wedding Package | ₱165,000 |
| Premium Wedding Package | ₱240,000 |

## 3. Booking request

```mermaid
flowchart TD
    A["Client opens the booking page"] --> B{"Which service?"}
    B -->|"Full Service"| C["Budget, venue status, theme"]
    B -->|"Half Service"| D["Suppliers already booked, help still needed"]
    B -->|"Customized Package"| N2["Services and suppliers needed, budget"]
    B -->|"Basic or Premium"| N3["Couple's names, venues, package choices"]
    N2 --> E
    N3 --> E
    C --> E["Contact details, event details, meeting preference"]
    D --> E
    E --> F["Agree to the Terms and Privacy Notice"]
    F --> G["Submit"]
    G --> H{"Details valid?"}
    H -->|"No"| I["Show which fields to fix"]
    I --> E
    H -->|"Yes"| J["Save booking as Pending"]
    J --> K["Show thank-you message"]
    J --> M["Email BBE and the client"]
    K --> N["Optional: pick a meeting slot"]
```

**Required from everyone:** full name, email, contact number, event type, preferred event date, and consent.

**Required by service**

| Service | Required | Optional |
|---|---|---|
| Full Service | Budget range, venue status | Venue name, theme or motif |
| Half Service | At least one supplier already booked | Venue name, what they still need help with |
| Customized Package | At least one service or supplier, budget range | Venue name, more about what they need |
| Basic Wedding Package | Names of bride and groom, venue status | Ceremony and reception venues, prenup date, theme or motif |
| Premium Wedding Package | Same as Basic, plus choice of photo booth and food station | Same as Basic |

**Optional for everyone:** number of guests, meeting date, time and place, and additional details.

**Good to know**

- A request is **not a confirmed booking**. Every new request starts as **Pending**.
- Event and meeting dates can't be in the past.
- The meeting slot picker appears only if a Cal.com or Calendly link is set up.

### Emails sent after a booking

| Email | Goes to | Contains |
|---|---|---|
| New request alert | BBE | Client's contact details, all their answers, and a link to the booking in the dashboard |
| Booking Request Received | Client | Thank-you message with the event, package and date, plus BBE's contact details |

These are sent only when Resend is set up (`RESEND_API_KEY`). Without it, bookings are still saved and appear in the dashboard.

## 4. Admin sign-in

```mermaid
flowchart TD
    A["Open /admin"] --> B{"Signed in?"}
    B -->|"No"| C["Login page"]
    C --> D{"Correct login?"}
    D -->|"No"| C
    D -->|"Yes"| E{"On the admins list?"}
    B -->|"Yes"| E
    E -->|"No"| F["Signed out, back to login"]
    E -->|"Yes"| G["Dashboard"]
```

There is no public sign-up. Admin accounts are created in Supabase.

## 5. Admin pages

| Page | Address | Used for |
|---|---|---|
| Dashboard | `/admin` | Booking counts, newest requests, upcoming confirmed events |
| New Bookings | `/admin/bookings?view=new` | Pending requests, oldest first |
| All Bookings | `/admin/bookings` | Search, and filter by status or service |
| Booking Details | `/admin/bookings/[id]` | Full request, price and inclusions, contact buttons, status and its history |
| Booking History | `/admin/history` | Completed, rejected and cancelled bookings |
| Gallery Management | `/admin/gallery` | Create, edit, publish and delete photo albums |

## 6. Handling a booking

```mermaid
stateDiagram-v2
    [*] --> Pending: client submits
    Pending --> Contacted: BBE reaches out
    Contacted --> Confirmed: both sides agree
    Confirmed --> Completed: event is done
    Pending --> Rejected: BBE declines
    Contacted --> Rejected: BBE declines
    Contacted --> Cancelled: client backs out
    Confirmed --> Cancelled: event called off
    Completed --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

1. Open the request from **New Bookings**.
2. Contact the client by phone, or with **Email client in Gmail**, which opens a message already filled in.
3. Set the status to **Contacted**.
4. Once both sides agree on the arrangements, set it to **Confirmed**.
5. After the event, set it to **Completed**. It then appears in **Booking History**.

This is the usual path. The system doesn't enforce the order, so an admin can correct a status at any time. Every change is recorded with the date and the admin who made it. Changing a status **does not email the client**.

## 7. Photo albums

```mermaid
flowchart TD
    A["Admin selects one or more photos"] --> B["Add a title, optional event date and description"]
    B --> C["Upload (large photos are resized)"]
    C --> D{"Show on the website?"}
    D -->|"Yes"| E["Album shown on the home page"]
    D -->|"No"| F["Saved in the dashboard only"]
    F -->|"Publish"| E
    E -->|"Unpublish"| F
```

- Photos can be JPG, PNG or WebP, up to 100 per upload. More can be added to an album later.
- Opening an album in the dashboard lets an admin change its details and date, add photos, set the cover, and hide or delete single photos.
- The event date shows on the album cover and in the full-screen view.
- Covers and photos keep their original shape on the website.
- **Display order** controls position: lower numbers show first.
- The home page shows 6 albums at first. **View More Events** adds 6 more each time.
- If no albums are published, the website shows built-in sample photos.
- A deleted photo or album disappears from the dashboard at once, and from the website the next time the page is loaded. Deleting is permanent.

## 8. Who can do what

| Action | Visitor | Admin |
|---|:---:|:---:|
| View public pages and published albums | Yes | Yes |
| Send a booking request | Yes | Yes |
| View bookings and change their status | No | Yes |
| Manage photo albums | No | Yes |

The database enforces these rules too, not just the website's pages.

## 9. Where it lives in the code

| Part | File or folder |
|---|---|
| Public pages | `src/app/` |
| Public page components | `src/components/site/` |
| Booking validation and saving | `src/app/actions.ts` |
| Photo albums on the website | `src/lib/gallery.ts` |
| Emails | `src/lib/email.ts`, `src/lib/acknowledgement.ts` |
| Service names, prices and inclusions | `src/lib/content.ts` |
| Business contact details and social links | `src/lib/env.ts` |
| Admin pages | `src/app/admin/` |
| Admin sign-in checks | `src/middleware.ts`, `src/lib/auth.ts` |
| Database setup and access rules | `supabase/schema.sql` |
