# SivaLabs Academy

A Hugo site for the public catalogue at `sivalabs-academy.com`.

## Run locally

Install [mise](https://mise.jdx.dev/getting-started.html). 
From the repository root, run these commands to install the Hugo version pinned in `mise.toml` and start the preview:

```sh
mise trust
mise install
mise run dev
```

Open [http://localhost:1313/](http://localhost:1313/). The preview reloads as you edit content, templates, or CSS. 
Press Ctrl+C to stop the server. 
If port 1313 is in use, run `mise run dev --port 1314` and open [http://localhost:1314/](http://localhost:1314/).

Run `mise run build` to generate production files in `public/`. 
Run `mise run check` to verify that Hugo builds without warnings.

## Deploy to Cloudflare Pages

1. In Workers & Pages, create a Pages project connected to this Git repository.
2. Set the build command to `hugo --gc --minify`, the output directory to `public`, and the build variable `HUGO_VERSION` to `0.169.0`. Cloudflare picks up the enquiry function from `functions/api/enquiry.js`.
3. Onboard `sivalabs-academy.com` as a sending domain in Cloudflare Email Service. On Workers Free, verify the receiving inbox as a destination address.
4. Under the Pages project's Settings → Variables and Secrets, configure these production runtime values and redeploy.

   | Name | Value |
   | --- | --- |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
   | `EMAIL_API_TOKEN` | Secret API token scoped to your account with Email Sending: Edit |
   | `ENQUIRY_FROM` | Sender on your onboarded domain, such as `enquiries@sivalabs-academy.com` |
   | `ENQUIRY_TO` | Inbox where you want to receive enquiries |

5. Add `sivalabs-academy.com` as a custom domain in Pages and verify DNS and HTTPS. For an apex domain, add the domain to the same Cloudflare account and use the assigned Cloudflare nameservers at your registrar.
6. Submit a test enquiry on the hosted site. Check that you reach the confirmation page, the message arrives in your inbox, and Reply addresses the person who submitted it.

Configure separate preview variables if you want submissions from preview deployments.

- [Deploy Hugo on Cloudflare Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-a-hugo-site/)
- [Cloudflare Email Sending](https://developers.cloudflare.com/email-service/)

## Edit content

- **Catalogue** — Each Markdown file under `content/courses/` defines a course. Replace the sample listings with confirmed formats, instructor information, prices, durations, prerequisites, and syllabi. The catalogue, homepage cards, and enquiry selector read from these files.
- **Learning materials** — Edit `content/resources/index.md` to describe available materials. Store paid recordings, PDFs, and ZIP files behind access controls outside the Hugo project. Share access with learners after arranging payment.
- **Enquiries** — Review submissions in your inbox, reply to the learner, and coordinate payment and access by email.
- Review the instructor copy in `content/about/index.md` before publishing.
