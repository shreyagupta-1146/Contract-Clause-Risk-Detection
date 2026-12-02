# Test and demo guide

Simple English. Three parts:

* **Part A**: text to test with: real documents to download, and three ready-made samples to paste.
* **Part B**: how to test each feature, one by one, and what the result means.
* **Part C**: why the app works this way (which model does what, and why).

All results below were measured on 1 December 2026 with the default checker (TF-IDF) on this laptop.
Small differences on another computer are normal. A big difference is a bug: tell the team.

For installing and starting the app, and for the older test files, see [HOW_TO_RUN_AND_TEST.md](HOW_TO_RUN_AND_TEST.md).

---

## Part A. Text to test with

### A1. Real documents you can download

Download the file yourself, then use **Choose a file** (PDF works) or copy and paste the text.
Long documents work (up to 600,000 characters), but start with one chapter so the list stays short.

| Document | Where to get it | Choose | What to expect |
|---|---|---|---|
| **DPDP Act, 2023** (a law) | India Code PDF: <https://www.indiacode.nic.in/bitstream/123456789/22037/2/a2023-22.pdf> | Detect automatically | A law is **not a contract**, so expect **very few flags** (0 to 3, all *Possible*). It will read as a *Business contract*. *Indian statute referenced* may appear where the Act names another Act. This shows the checker does not flag everything. |
| **DPDP Rules, 2025** (rules under the law) | MeitY page: <https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa?pageTitle=Digital-Personal-Data-Protection-Rules-2025> | Detect automatically | Same as the Act: very few flags. |
| **FSSAI Licensing and Registration Regulations, 2011** (rules for food businesses) | FSSAI PDF: <https://foodregulatory.fssai.gov.in/All%20Docs/Safe%20Food%20Practices/FSS_Licensing_Regulations.pdf> (amendments: <https://fssai.gov.in/cms/amendments-fss-licensing-registration.php>) | Detect automatically | Same: very few flags, because it is a regulation, not a contract. |
| **Terms of Use or Privacy Policy of an Indian app** (shopping, food delivery, payments, travel) | The *Terms* or *Privacy* link at the bottom of the app's website | Consumer terms | Many flags: *Contract by using, Unilateral change, Unilateral termination, Limitation of liability, Jurisdiction, Choice of law*. If the policy says "by using the app you consent…", the *Contract by using* card shows the **DPDP reading pointer**. |
| **GeM General Terms and Conditions** (government buying) | GeM portal, gem.gov.in. An older official copy: <https://assets-bg.gem.gov.in/resources/pdf/GTC_on_GeM_v1.10_31Jan19.pdf> | Business contract | Long. Flags such as *Termination for convenience, Liquidated damages, Cap on liability*; India checks such as *Indemnity, Arbitration under the 1996 Act, GST / taxes*. |
| **CPWD General Conditions of Contract 2023** (government works) | cpwd.gov.in → *Publications* | Business contract | Like GeM, plus *Compensation for delay, Force majeure, Stamp duty*. |

> We tested law text with other Indian Acts (0 to 3 flags each), not with these exact PDFs. Laws change, so numbers can differ.
> To see how the app reacts when a **contract mentions** the DPDP Act or FSSAI rules, use samples 1 and 2 below.

### A2. Ready-made samples (copy everything inside the box)

They are made up for this project. The same text is in `docs/test_documents/` (files 08, 09 and 10), so you can also use **Choose a file**.

**Sample 1: app terms that ask for consent by use (DPDP)**, file `08_app_privacy_dpdp.txt`

```text
FICTIONAL TEST DOCUMENT. Written for Clause Risk Lab to test the app. It is not a real agreement and not legal advice.

PaisaPal App: Terms of Use and Privacy Notice

1. Acceptance. By downloading, registering on or using the PaisaPal app, you agree to these Terms and to our Privacy Notice. If you do not agree, please do not use the app.

2. Your personal data. By using the app you consent to the collection, storage and processing of your personal data, including your name, mobile number, location, contacts and transaction history, for the purposes described in this Notice. We process personal data in accordance with the Digital Personal Data Protection Act, 2023.

3. Sharing. We may share your personal data with our group companies, lending partners and service providers in India or abroad.

4. Changes. We may change these Terms or this Privacy Notice at any time without prior notice. Your continued use of the app after a change means that you accept the changed Terms.

5. Withdrawing consent. You may withdraw your consent at any time by writing to our Grievance Officer at grievance@paisapal.example. If you withdraw consent, we may stop providing the services to you.

6. Your account. We may suspend or close your account at any time, for any reason, without notice.

7. Liability. In no event shall PaisaPal be liable for any loss of data, profits or savings. Our total liability shall not exceed Rs. 1,000 or the fees you paid in the last three months, whichever is lower.

8. Disputes. These Terms are governed by the laws of India. The courts at Mumbai shall have exclusive jurisdiction over any dispute.
```

What you should see (Detect automatically):

* Type found: **Consumer terms**.
* **11 flags**: 7 *High confidence*, 1 *Likely*, 3 *Possible*.
* *Contract by using* (clause 1): "The text says you agree to the terms by downloading." This card shows the **DPDP reading pointer** (*Consent to data processing*).
* *Unilateral change* (clause 4): "…can change the terms, without telling you first." Also has the DPDP pointer.
* *Unilateral termination* (clause 6): "The provider says it can close your account, without telling you first."
* *Limitation of liability* (clause 7, first sentence): "The provider says it is not responsible for losses or harm."
* *Limitation of liability* (clause 7, second sentence, *Possible*): "…and caps what it owes at **Rs. 1,000**." The amount is copied from the quote.
* *Unilateral termination* (clause 5, *Likely*): "Flagged as … but the quoted words alone do not clearly show it." This is the app being honest, not an error (see Part C).
* India checks: *Indian statute referenced* ("Digital Personal Data Protection Act"), *Governing law: India*, *Exclusive courts named* (Mumbai).

**Sample 2: a food-delivery app's terms for restaurants (FSSAI)**, file `09_restaurant_partner_fssai.txt`

```text
FICTIONAL TEST DOCUMENT. Written for Clause Risk Lab to test the app. It is not a real agreement and not legal advice.

TiffinTap Restaurant Partner Terms

1. Food licence. The Restaurant Partner shall hold a valid FSSAI licence or registration under the Food Safety and Standards Act, 2006 at all times and shall show its FSSAI licence number on its menu. TiffinTap may delist the Restaurant Partner immediately if the licence is suspended or expires.

2. Food safety. The Restaurant Partner is solely responsible for the safety, hygiene and quality of the food it prepares, and for following the Food Safety and Standards (Licensing and Registration of Food Businesses) Regulations, 2011.

3. Commission and payments. TiffinTap shall charge a commission of 22% of the order value plus GST. Payments shall be settled every week after deducting the commission, TDS and any refunds given to customers.

4. Changes. TiffinTap may revise the commission rate and these Terms from time to time at its sole discretion by posting the revised Terms on the partner portal.

5. Late orders. If an order is handed over late more than three times in a week, the Restaurant Partner shall pay a penalty of Rs. 500 for each further late order.

6. Indemnity. The Restaurant Partner shall indemnify and hold harmless TiffinTap against all claims, fines and losses arising from unsafe or wrongly labelled food.

7. Limit on liability. TiffinTap's total liability under these Terms shall not exceed the commission paid by the Restaurant Partner in the three months before the claim.

8. Ending the agreement. Either party may terminate these Terms by giving seven days' written notice. TiffinTap may suspend the Restaurant Partner's listing at any time without notice.

9. Disputes. These Terms shall be governed by the laws of India. Any dispute shall be referred to a sole arbitrator appointed by TiffinTap under the Arbitration and Conciliation Act, 1996. The seat of arbitration shall be Gurugram.
```

What you should see:

* Detect automatically picks **Business contract**, with the yellow note *"The document type was a close call…"*. That is right: this is a business deal written like app terms.
* As **Business contract**: **5 flags**. *Cap on liability* (High confidence, clause 7), *Termination for convenience* (Likely, clause 8: "…by giving seven days notice"), and 3 weak *Possible* ones (*Liquidated damages* on the Rs. 500 penalty, *Change of control*, and *Non-compete* on the line "It is not a real agreement…", which is a false alarm).
* **11 India checks**: *Indian statute referenced* twice (the Food Safety and Standards **Act** and the **Regulations**), *GST / taxes* (GST and TDS), *Compensation for delay* ("penalty of Rs. 500"), *Indemnity* ("indemnify", "hold harmless"), *Governing law: India*, *Arbitrator chosen by one party* ("sole arbitrator appointed by TiffinTap"), *Arbitration under the 1996 Act*, *Seat / venue of arbitration* (Gurugram).
* Now choose **Consumer terms** and press *Check this text* again: **7 flags**, different ones: *Unilateral change* (clause 4, High confidence), *Unilateral termination* (clause 8, suspending the listing), *Limitation of liability*, *Choice of law*, and weaker *Unilateral change* and *Arbitration* (×2). The India checks stay the same.

**Sample 3: rupee amounts and Indian abbreviations**, file `10_rupee_amounts_flat.txt`

```text
FICTIONAL TEST DOCUMENT. Written for Clause Risk Lab to test the app. It is not a real agreement and not legal advice.

Leave and Licence Agreement: Flat 402, Sunrise Residency, Pune

Sl. No. 1. Security deposit. The Licensee shall pay an interest-free security deposit of Rs. 1,00,000 (Rupees One Lakh only) to the Licensor, Smt. Kavita Rao, before moving in.

Sl. No. 2. Licence fee. The licence fee is Rs. 25,000 per month, payable by the 5th day of each month into the account of Sunrise Homes Pvt. Ltd.

3. Late payment. If the fee is paid late, a late charge of Rs.500 per day will be added, up to a maximum of ₹ 15,000.

4. Maintenance. Society maintenance of INR 3,500 per month shall be paid by the Licensee.

5. Repairs. Repairs costing more than Rs. 2 lakh shall be shared equally between the parties.

6. Ending the agreement. The Licensor may terminate this agreement at any time, without giving any reason, by giving 15 days' notice to the Licensee.

7. Stamp duty. The stamp duty and registration charges of about Rs. 4,200 shall be paid by the Licensee alone.
```

What you should see:

* **On the Indian documents page** (main use, see B12): **9 sentences**. The first two come from the "FICTIONAL TEST DOCUMENT" line; then exactly **one sentence per numbered clause** (7). "Rs. 1,00,000", "Smt. Kavita Rao", "Pvt. Ltd.", "Rs.500", "₹ 15,000", "INR 3,500" and "Rs. 2 lakh" each stay inside their sentence.
  If any sentence starts with "1,00,000" or "Ltd.", the rupee fix is broken.
* **On Check a contract, as Consumer terms**: 2 flags (*Unilateral termination*, Likely, clause 6; *Unilateral change*, Possible) and the India check *Stamp duty*.
* As *Detect automatically* it reads as a *Business contract* and gives 7 flags, almost all *Possible* (for example *Liquidated damages* on the late fee). A good example of why weak flags are marked *Possible*.

---

## Part B. Test each feature, one by one

Start the app first (two terminals, see [HOW_TO_RUN_AND_TEST.md](HOW_TO_RUN_AND_TEST.md), section 2). Open <http://127.0.0.1:8080>.

**B1. Check a contract**
1. Paste Sample 1. Keep *Detect automatically*. Press **Check this text**.
2. You see: 11 flags on the right, **At a glance** above them (flags per kind of risk, and *Read these first*).
3. Meaning: the checker read every sentence and marked the ones that look like the 8 kinds of unfair term.

**B2. Read one card**
1. Open the *Unilateral termination* card for clause 6.
2. Check each part: confidence word, kind of risk, **In short**, **The exact words in the document**, *What it says*, *Why it may matter*, *What to check*, the reading pointer.
3. Meaning: the quote is the evidence. The three lines explain only what the quote says.

**B3. Quote verified (live check)**
1. Look for **Quote verified** on any card.
2. In the text box, change a word inside that quote (for example "suspend" → "pause").
3. You see: **Not found in edited text** on that card.
4. Meaning: the app checks every quote against your text, all the time. A quote can never be made up.

**B4. Document type**
1. Paste Sample 2. Keep *Detect automatically*. Check.
2. You see: *Business contract*, the yellow *close call* note, 5 flags.
3. Choose **Consumer terms (website, app, membership)**. Check again. You see 7 different flags.
4. Meaning: there are two checkers, one for consumer terms and one for business contracts (Part C). Choosing the right type matters.

**B5. India checks and reading pointers**
1. With Sample 2 checked, find the India checks (for example *Indian statute referenced*, *Seat / venue of arbitration*).
2. Paste Sample 1, check, and open *Contract by using*. You see the DPDP pointer: *Consent to data processing*.
3. Meaning: India checks are exact text rules for Indian things (GST, stamp duty, Indian Acts, seat of arbitration). Pointers are short notes about Indian law to read; each shows whether a lawyer still has to verify it.

**B6. Rupee amounts in the explanation**
1. Sample 1, card *Limitation of liability* for the second sentence of clause 7 (*Possible*; choose the filter *All* or *Possible*).
2. You see: "…caps what it owes at **Rs. 1,000**."
3. Meaning: facts (amounts, days, places) are copied from the quote, never invented. ₹, Rs., INR, lakh and crore are understood.

**B7. Honest "not sure" cards**
1. Sample 1, *Unilateral termination* for clause 5 (*Likely*).
2. You see: "Flagged as … but the quoted words alone do not clearly show it."
3. Meaning: the highlighted words did not contain enough to support a full reason, so the card says so instead of guessing.

**B8. Word helper**
1. Hover over (or tap) a word with a dotted line in a quote, for example *sole discretion* or *indemnify*.
2. You see: a small card with an easy meaning, in the chosen language.

**B9. In plain words**
1. Sample 2 as *Consumer terms*. Open *Unilateral change* (clause 4). Press **In plain words**.
2. You see: "at its sole discretion" → "as it decides", "from time to time" → "now and then"; the reading grade goes down a little (about 6.7 → 6.3); *unclear wording*: *from time to time*, *sole discretion*, each with a question to ask.
3. Meaning: the contract's own sentence is reworded by fixed rules. Numbers, names and "not" are checked, so the meaning cannot change.

**B10. Translate into Hindi**
1. On any card press **Translate**. Choose what to translate: *Quote*, *Whole clause* or *Whole clause, in plain words*. Choose the quality: *Better* or *Light*.
2. Timing and memory (measured on this laptop):
   * The **first** translation after starting the app takes about **25 seconds** (the translator starts up). Switching quality, or translating again after the 2-minute rest, takes about 6 seconds (*Light*) or 12 seconds (*Better*). After that, each one takes **1 to 2 seconds**.
   * *Better* (NLLB-200) uses about **1.8 GB** while it is open; *Light* (a small Marian model) about **0.9 GB**. Only one is open at a time.
   * About **2 minutes** after your last translation, it closes and the memory comes back.
3. Try Sample 3, clause 1, *Whole clause*, *Better*. You should see: "…श्रीमती कविता राव को 1,00,000 रुपये (केवल एक लाख रुपये) की ब्याज मुक्त सुरक्षा जमा राशि…". The amount, the lakh and the name are all kept.
4. Numbers are checked every time. In all 14 test translations, no amount was lost or changed (for example "Rs. 1,000" → "1,000 रुपये").
5. Compare the two qualities on Sample 2, clause 4 (*Consumer terms*, card *Unilateral change*, *Whole clause*):
   * *Better*: correct, including "at its sole discretion" → "अपनी एकमात्र विवेकानुसार".
   * *Light*: the meaning gets mixed up, and "TiffinTap" becomes "Tufinit".
   * A computer translation can still leave out a phrase (in one test, *Better* dropped "at its sole discretion" when given the sentence without its heading). So always read the English next to it: the English wording is what the contract says.
6. If memory is low: *Better* needs about 1.4 GB free to start, *Light* about 0.8 GB. If *Better* does not fit, *Light* answers and the box says so; if neither fits, you get a plain message. Close other programs first (restarting the laptop before a demo is easiest).
7. Meaning: this is a computer translation of the contract's own words, always labelled *Machine translation*. The card's own Hindi text (B13) is hand-written and does not use it.

**B11. Listen and Test the highlight**
1. **Listen** reads the card aloud with the computer's voice.
2. **Test the highlight** → **Run the test**. Example, Sample 1 clause 6: the score is 0.99 with the full sentence, **0.12 without the highlighted words** (the flag disappears), and 0.98 with only them.
3. Meaning: the highlighted words really are why the flag was raised.

**B12. Indian documents page (rupee test)**
1. Menu: **Indian documents** → **Add a document**. Name: "Rupee test". Paste Sample 3 into *Full text*. *Kind*: **Other contract**. *Operates in*: **India**. Press **Add and split into sentences**.
2. You see: **9 sentences**: two from the first line, then one per clause, each whole with its rupee amount.
3. Mark the sentence that starts "6. Ending the agreement" with key `2` (*Unilateral termination*), and all the others with `0` (fair).
4. Bottom of the page, **Does the checker match your marks?** (TF-IDF, *Same as the Review page*). Under *Document*, choose "Rupee test". You see *Marked* 1, *Checker flagged* 1, *Marked and flagged* 1, and agreement **9 of 9** (100%). The checker also flags *Unilateral change* on that sentence. That is listed under *Sentences the checker flagged with a kind that was not marked*, with "Not marked: Unilateral change". With **Balanced**, that extra flag goes away.
5. With *All documents*, the *By document* table gives one line per document. Press a name to see only that document.
6. **When you finish, remove the test document** (bin icon, then *Yes, remove it*), so it does not mix with your real documents.
7. Meaning: this is how the project measures how well the checker works on Indian documents. Why the 1.00 and 100% look so perfect here: one sentence, done right. A score from fewer than three sentences is shown in grey for this reason, and every percentage shows its counts ("9 of 9").

**B12b. Two people mark the same document (agreement)**
1. Add a test document as in B12. Under *You are*, choose **Annotator 1** and mark every sentence. Then choose **Annotator 2** and mark it again, giving a few sentences a different answer.
2. *Label counts* now shows both people's counts side by side (A1, A2).
3. *Agreement between the two annotators* appears once both marked at least 5 of the same sentences. It shows the same "unfair or fair" answer ("9 of 13"), exactly the same kinds ("8 of 13"), then Cohen's κ. Below the table, *Where the two people differ* lists each sentence with both answers.
4. If one person marked **every** shared sentence unfair, κ is 0 even when they mostly agree. The page says so in a blue note. κ only becomes useful when some shared sentences are marked fair. κ shows "–" for a kind nobody used.
5. In *Does the checker match your marks?*, switch *Whose marks* between Annotator 1 and Annotator 2: each person's marks are compared with the checker separately.
6. Remove the test document when you finish.

**B13. Three languages**
1. Top bar: **English**, **Simple English**, **हिन्दी**.
2. You see: every button, label and explanation changes. The quote stays in English (it is the contract's own wording).
3. Nothing is checked again; only the words change.

**B14. Results page**
1. Menu: **Results**. Top: *The last contract you checked* (from B1) and the comparison with your marks (from B12), with the same *Whose marks* and *Document* choices. It starts with the person last chosen under *You are*.
2. Below: the saved research figures. They do not change when you check a contract.

**B15. Legal-BERT and "systems agree"** (optional, uses the graphics card)
1. Switch **Legal-BERT** on, paste `docs/test_documents/01_gym_membership.txt`, choose *Consumer terms*, check.
2. You see: cards marked *2 systems agree*. Switch on **Show only where systems agree** to keep only those.
3. It frees the graphics card after 2 minutes of rest.

**B16. Filters, review marks, export**
1. Filters *All / High confidence / Likely / Possible*; **A− / A+** for text size.
2. *Mark as reviewed*, *Needs a lawyer*, *Dismiss*; keys `j`, `k`, `r`, `l`, `d`.
3. **Export** saves your review as a Markdown file.

**B17. Wrong input**
* `docs/test_documents/07_hindi_text_should_be_refused.txt`: a message says the text is mostly not in English letters. Nothing is checked.
* Only a few words: "Add a few sentences first: the text is too short to review."
* A picture or `.zip` file: *unsupported file type*.

**B18. Explanation study** (look only)
* Read the *Steps* tab. Do **not** press *Lock the rules* or *Pick the items* in the real study unless the team is ready.
* To try every screen with toy data, use the demo command in HOW_TO_RUN_AND_TEST.md, section 3.

**B19. Automatic tests**
```powershell
cd C:\Users\Shreya\OneDrive\Desktop\NLP
D:\contract-risk\venv\Scripts\python.exe -m pytest tests -q
```
Today: 237 passed, 1 skipped. In `frontend`: `bun run test` (54 passed), `npx tsc --noEmit` (no errors), `npx eslint src` (no errors).

---

## Part C. Why it works this way (methodology note)

**The default checker: TF-IDF with logistic regression.**
* Used for every check, because it is fast (about 0.1 s for these samples, about 3 s for a 230,000-character contract), runs on the CPU, and the whole server needs only about 320 MB.
* Its highlight is exact: it shows the words that really pushed the score up. When you remove them, the score falls (Sample 1, clause 6: 0.99 → 0.12).
* On the 1,607-sentence test set it scored 0.773 (macro-F1). Legal-BERT scored 0.779. The difference is too small to count (p = 0.78).

**Legal-BERT: optional, not the default.**
* It is a bigger model that has read a lot of legal text. It is a good second opinion ("2 systems agree").
* It is not the default because it needs the graphics card (about 2.5 GB) or about 17 s per page on the CPU, and it is not more accurate here.
* Its highlight comes from Integrated Gradients (an estimate of which words mattered). *Attention rollout* was tested too and was no better than random words, so it is not used for highlights.

**A large language model (LLM): not used in the app.**
* It is implemented, but it is heavy (about 6 GB), was not tested at scale, and a small local version answered nothing useful in a test. It is switched off.

**Two checkers for two kinds of documents.**
* *Consumer terms*: learned from the Terms of Service of 50 online platforms (Unfair-ToS), with 8 kinds of unfair term.
* *Business contracts*: learned from 510 contracts between companies (CUAD), with 33 kinds of clause; the app shows the risky ones.
* That is why the document type matters (Sample 2), why a job offer can get odd flags like *Change of control*, and why a **law** (DPDP Act, FSSAI rules) gets almost no flags: a law is not a deal between two sides, so it looks like neither kind.

**India checks: rules, not a model.**
* Twelve exact text rules for things the models were never taught, such as GST and TDS, stamp duty, Indian courts and seat of arbitration, a one-sided arbitrator, the 1996 Arbitration Act, penalties in rupees, indemnity, force majeure and Indian Acts (now including the **Food Safety and Standards** Act and Regulations and the **DPDP Rules**).
* The evidence is the matched words, so they are always exact and cost almost nothing.
* *Indemnity* comes from a rule because the business-contract checker has no indemnity category.

**Indian-law reading pointers.** Ten short notes written by the team (Contract Act ss. 27, 28, 74; Consumer Protection Act; Arbitration Act; DPDP Act; Copyright Act s. 19; stamp duty; Article 299). Each says who it applies to and what to check, and shows whether a lawyer still has to verify it.

**Explanations: fixed sentences, facts only from the quote.**
* Each kind of risk has a hand-written sentence pattern. Only facts found **in the quote** (amounts, days, places) are filled in, so nothing can be invented. Free text from an AI model was not used for this, because it can add facts that are not in the contract.
* If the quote is not enough, the card says *"the quoted words alone do not clearly show it"* (Sample 1, clause 5).
* Before any card is shown, automatic checks look for numbers or names not in the quote, flipped meaning, advice-like phrases, length and reading level.

**Quotes are always checked.** Exact match, then a match that ignores spacing and quote marks, then a near match; if all fail, the flag is dropped. The browser checks again whenever you edit the text (B3).

**Indian writing is handled on purpose.**
* The sentence splitter knows *Rs., Pvt., Smt., Sl. No.*, so "Rs. 1,000" is not cut in two (Sample 3).
* New today: a highlight now keeps a whole amount ("not exceed Rs. 1,000", not "not exceed Rs.") and the word "no" or "not" in front of it ("In no event shall … be liable", not "event shall … be liable"). Without this, the card could not use the amount, and the highlight could read like the opposite.

**Languages.**
* Simple English and Hindi on screen are **written by hand**, not machine translated, so the meaning of legal words does not drift. The quote stays in English, because it is the contract's own wording and must match the document.
* *In plain words* uses a fixed list of word swaps plus safety checks (numbers, names, "not"), not an AI rewrite, so it cannot change what a clause says. If a check fails, it shows the original.
* *Translate* uses NLLB-200 (*Better*, chrF 43.4 against hand-written Hindi, about 1.8 GB while open) or a small Marian model (*Light*, chrF 33.5, about 0.9 GB). *Better* is the default because its Hindi is much closer to the meaning; *Light* exists for when memory is short. Each runs in its own process and closes after 2 minutes, so memory comes back (freeing a model inside the main service did not give memory back to Windows, which is why it is a separate process). A number guard checks every translation. Only Hindi is offered, because the team can check Hindi. IndicTrans2 was not used because it needs code downloaded at run time.

**Confidence words.** *High confidence*, *Likely* and *Possible* are three thresholds set on validation data. For example, *High confidence* "Contract by using" flags were right 81% of the time there. *Possible* finds more but also gives false alarms (Sample 2, the *Non-compete* flag on the first line).

**The comparison with your marks** is worked out on the spot from your marks and the checker's flags. Nothing is stored, so it changes as you mark. Each person's marks are compared separately, for all documents or one, because two people can disagree and the checker should not be judged against a mix of both. Counts are shown next to every percentage, and scores from fewer than three sentences are grey, because on a small sample one sentence can swing a score from 0 to 1.00.

**Agreement between two people** uses Cohen's κ, which removes the agreement you would get by chance. On a small sample κ can mislead: if one person calls every sentence unfair, κ is 0 even when the two mostly agree. So the plain counts come first, and the page says when κ cannot show agreement.

**Together:** a fast, light checker that tells you where to look, shows the exact words, explains only what those words say, adds Indian context by rules and notes, and says so when it is unsure. This helps a student, a tenant or a small business read a contract before signing, in English, Simple English or Hindi, on an ordinary laptop. It is not legal advice.
