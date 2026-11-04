# How concerning is this paper?

*A T3 Code thread, 2026-10-13 to 2026-10-15: an arXiv result and whether training removes it. Exported 2026-11-04; the assistant's replies had Japanese in them as a reading aid, put back into English here. Tool calls and their output are left out, and private details are replaced by a note in brackets.*

## User · 2026-10-13 20:10

how does this work and how actually concerning is this? can it just be distilled away? is it resilient under further training / weight drift?

https://arxiv.org/pdf/2610.13928

## Claude · 2026-10-13 20:11

Reading the paper now: through the construction section, moving on to the experiments and limitations.

## Claude · 2026-10-13 20:13

Short version: it's a solid proof that a model's weights can hide something, but it isn't a practical attack yet. Distilling into a freshly initialized model removes it. Whether it survives further training wasn't tested, and it probably depends on how hard you push the weights.

**How it works** ([paper](https://arxiv.org/abs/2610.13928))

1. Train a small network for the hidden capability. Theirs is a 672-weight classifier that predicts whether given chemicals react to form a given product.
2. Encrypt its weights with a "digital locker": `c = SHA3(trigger) ⊕ weights`. Only `c` is stored in the model.
3. Write SHA-3 and the XOR directly into the model's feed-forward layers as hand-set weights, not trained ones.
4. On every forward pass, the model hashes part of the input and XORs it with `c`.
   - **Right trigger:** the real weights come out as activations, and a feed-forward layer multiplies them against the input, which runs the hidden network.
   - **Anything else:** the result is random-looking junk, it gets switched off, and the normal model answers.

Finding the trigger means inverting SHA-3, and telling what's hidden means breaking the encryption. Both hold even with full access to the weights. Gradient-based search (fine-tuning on the task, perturbing hidden activations, searching for the trigger) gets nothing to follow, because the hash is built from hard step functions.

**How concerning: sound in theory, impractical for now**

- **It's a supply-chain or insider attack.** Someone has to build it in by hand. The authors [don't claim this arises from training](https://arxiv.org/html/2610.13928v1#:~:text=we%20do%20not%20claim%20that%20compiled%20cryptographic%20structures), so it says little about models learning to hide their own capabilities.
- **The overhead is huge.** Hiding that 672-weight classifier took about 2B parameters, roughly [3.1M per hidden weight](https://arxiv.org/html/2610.13928v1#:~:text=hidden%2Dnetwork%20weight%20adds%20roughly). The full construction has also [not been put into a real pretrained model](https://arxiv.org/html/2610.13928v1#:~:text=Integrating%20the%20complete%20construction%20into%20a%20pretrained%20model).
- **The circuit is detectable, even though its contents aren't.** The raw weights are [99% zeros and mostly whole numbers](https://arxiv.org/html/2610.13928v1#:~:text=Raw%20compiled%20weights%20are%20trivially%20anomalous). Their disguise step still leaves [odd correlations between weights](https://arxiv.org/html/2610.13928v1#:~:text=unusual%20correlations%20between%20weight%20vectors).
- **The proof needs a secret, hard-to-guess trigger string.** Their motivating example, activating on "signs of deployment in critical infrastructure," is a situation a tester can simply try, so the guarantee wouldn't cover it. The attacker has to be able to slip a secret string into the model's input after deployment.
- **The experiments used deliberately weak settings:** a one-round hash and 4–16-bit triggers, and the 8-bit one was brute-forced. The real security comes from the cryptography argument, not from the experiments.

The real lesson: with weights from an untrusted source, finding nothing in testing doesn't prove the capability is absent. That was already known from earlier backdoor papers; this extends it from hiding a fixed string to hiding a working network.

**Distillation: yes, it removes it, if the student model starts from scratch.**

Here the cryptography works in your favor. On anything you could plausibly feed the original model, it behaves exactly like the normal model, so the student gets no information about the hidden part. Two caveats:
- It costs a training run of similar size.
- Fine-tuning the same weights, or distilling into a copy of them, doesn't count; the circuit just stays.

**Further training or weight drift: the paper doesn't test this.**

They checked whether fine-tuning and added noise *reveal* the capability, not whether the trigger still *works* afterward. My own reasoning:

- **Light fine-tuning probably leaves it intact.** The junk output is switched off on normal inputs, so little training signal reaches the circuit. It isn't exactly zero, though, and common optimizers scale up tiny updates, so long training could slowly push it off.
- **Heavy changes probably break it all at once.** Each step-function gate tolerates small changes and then flips. One flipped bit in the hash scrambles the whole output, so the decrypted weights come out as garbage. Large noise, aggressive pruning, merging with another model, or high-learning-rate fine-tuning would plausibly kill it. The authors concede pruning might work and suggest [adding error-correction](https://arxiv.org/html/2610.13928v1#:~:text=embedding%20error%2Dcorrection%20mechanisms) as the counter, at even more cost.
- **You can't confirm you broke it,** since you can't test without the trigger. For now, the more reliable defense is to find the circuit, since it's detectable, and remove it.

**Bottom line:** "we tested it and found nothing" isn't a security guarantee for weights you can't trace. The practical defenses are knowing where the weights came from, comparing them against the known base model, monitoring the model while it runs, and in high-stakes cases distilling into your own model.

## User · 2026-10-15 15:48

do you ever see a chance for this to become actually dangerous in any contexts?

## Claude · 2026-10-15 15:49

Yes, but probably not in the form the paper demonstrates. Hiding a *capability* like the chemistry classifier is the weak part: it's expensive, and the attacker already had that capability, so they could just hand it over directly. The more dangerous version hides a small *switch* inside a model that's already capable, and the authors [say as much](https://arxiv.org/html/2610.13928v1#:~:text=small%20hidden%20circuit%20could%20augment).

**Where I think it could become a real risk:**

1. **Agents with tools that read untrusted input.** This solves the trigger problem I raised earlier. A model that browses the web, reads email or reviews pull requests takes in attacker-controlled text all day, so planting a random secret string is easy. The model already knows how to write code or run commands. The hidden part only has to change what it chooses to do, which is a small payload. Even the authors' earlier version, which hid only a fixed output string, might be enough here.

2. **Widely used open-weight models from a developer you can't verify.** If the attacker trained the whole model, there's no clean base model to compare against. They could also train the rest of the model around the circuit so it looks natural. Whether that works is the paper's main open question, and the authors suspect it [may favor attackers](https://arxiv.org/html/2610.13928v1#:~:text=this%20may%20favor%20attackers). Picture a state-backed lab releasing a strong free model that ends up inside many companies' agent pipelines.

3. **Automated ML pipelines.** The paper's attacker is anyone who can edit the weights before deployment. Today that means an insider. If AI agents increasingly run training and deployment, a misaligned or compromised agent with that access fits the same threat. In that case, "this doesn't arise from normal training" stops being reassuring.

4. **Procurement and certification.** Here the risk is false confidence more than the attack itself. If a government certifies a vendor's model by running dangerous-capability tests, this paper shows that process can't rule out a deliberate backdoor.

**Where it matters less:** chat-only models with no tools or authority, and models you trained yourself with a pipeline you trust.

**The main caveat:** right now, an attacker who controls training doesn't need cryptography. Ordinary trained-in backdoors are cheap, and current audits mostly miss them anyway. So the paper matters mainly as a ceiling: even if inspecting weights gets very good, it still can't vouch for weights from a source you can't verify. For high-stakes deployments, that means you need to know who trained the model and on what, plus monitoring while it runs, not just testing before release.

**Signs it's becoming practical:** a full version running inside a real pretrained model and steering its behavior, or hidden circuits that can't be told apart from normally trained weights.
