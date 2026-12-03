# How Scrolltide Works: Website Animations, AI Prompts, and Business Model

## 1. What Is Scrolltide?

Scrolltide is a website that showcases animated website sections and provides prompts that users can copy into AI coding tools such as:

- Claude Code
- Cursor
- v0
- Other AI coding assistants

Users can browse different website sections, preview their animations, copy the associated prompt, and use AI to recreate similar components in their own projects.

The important distinction is that **a prompt is an instruction for generating code, not the actual finished component.**

---

## 2. How Does Scrolltide Create Its Animations?

The animations shown on Scrolltide are likely already implemented as working website components.

For example, a section such as Sienna Bridge might contain:

- React components for the website structure.
- HTML for the page elements.
- CSS or Tailwind CSS for styling.
- JavaScript for interactive behavior.
- SVG illustrations for bridges, boats, birds, and rivers.
- CSS animations or Framer Motion for movement.
- Scroll-based interactions.

The website displays these components as live previews.

### Example: Sienna Bridge

A vintage Italian-inspired animated footer could contain:

- A Roman bridge.
- An animated river.
- Two boats moving across the river.
- Flying birds.
- Vintage burnt-sienna colors.
- Animated illustrations.
- Navigation links integrated into the design.

The animation is created through code, rather than being generated from scratch every time someone visits the website.

---

## 3. Two Separate Parts of Scrolltide

Scrolltide could have two main systems.

### A. Preview Website

The preview website displays the actual working animations.

Possible technologies:

| Technology | Purpose |
|---|---|
| React / Next.js | Website structure |
| HTML | Page elements |
| Tailwind CSS | Styling |
| JavaScript | Interactive behavior |
| Framer Motion | Animations |
| SVG | Custom illustrations |
| Vercel | Website hosting |

The animation preview is delivered to the visitor's browser, where the browser executes the code.

### B. Prompt Library

Each animation can have an associated prompt.

For example:

**Sienna Bridge**

The prompt might instruct an AI coding assistant to:

1. Create a vintage Italian-inspired footer.
2. Draw a Roman bridge using SVG.
3. Create an animated river.
4. Animate two boats moving across the river.
5. Add flying birds.
6. Use a burnt-sienna color palette.
7. Implement scroll-based animation.
8. Make the component responsive.

The user copies the prompt and pastes it into an AI coding tool.

The AI then generates a new implementation inside the user's project.

**Important:** The original source code is not necessarily included in the copied prompt.

---

## 4. How Does the Prompt Recreate the Animation?

There are two possible approaches.

### Approach A: Prompt-Only Generation

The prompt describes the desired appearance and behavior.

Example:

"Create a vintage Italian-inspired website footer with a Roman bridge, animated river, two moving boats, and flying birds."

The AI interprets the instructions and generates the code.

The results can vary because AI coding tools make different implementation decisions.

### Approach B: Detailed Implementation Instructions

A more sophisticated prompt can specify:

| Information | Description |
|---|---|
| Layout | Exact positioning of elements |
| Colors | Background, text, and illustration colors |
| Animation | Movement and direction |
| Timing | Duration and speed |
| SVG | Instructions for drawing illustrations |
| Scroll behavior | What happens when the user scrolls |
| Responsive design | How the component behaves on different screen sizes |
| Technology | React, CSS, JavaScript, etc. |

Detailed instructions reduce the AI's freedom and can produce more consistent results.

However, they still cannot guarantee pixel-perfect reproduction.

---

## 5. Why Does the Same Prompt Produce Different Results?

AI coding tools do not always generate identical code from identical instructions.

For example:

- Claude Code might implement the animation using CSS keyframes.
- Cursor might use Framer Motion.
- Another AI tool might use JavaScript animation libraries.

All three could produce a similar visual result using different implementations.

### Three Levels of Reproducibility

| Method | Expected consistency |
|---|---|
| Prompt only | Low to medium |
| Detailed prompt + screenshots | Medium to high |
| Original source code + assets | Very high |

**Key takeaway:** A prompt is an instruction, not the finished product.

If someone wants exactly the same animation, providing the original implementation is more reliable than asking another AI to recreate it.

---

## 6. Example: How an Animation Works

An animation does not need AI to run every time someone visits a website.

Once the AI generates the code, the browser executes that code.

For example:

```css
.boat {
  animation: boat-move 20s linear infinite;
}

@keyframes boat-move {
  from {
    transform: translateX(-100px);
  }

  to {
    transform: translateX(1200px);
  }
}
```

This creates a continuously moving boat.

As long as the code and environment remain the same, the animation behaves consistently.

The AI only needs to generate the implementation once.

---

## 7. Does Scrolltide Host the Animations on Its Server?

If Scrolltide displays working interactive previews, those previews need to be delivered to the user's browser.

However, the website does not necessarily need a complicated backend.

A possible architecture could look like this:

| Technology | Possible purpose |
|---|---|
| React / Next.js | Main website |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| SVG | Illustrations |
| Vercel | Website hosting |
| Supabase | User accounts and purchases |
| Stripe | Payment processing |

**Note:** These are examples of technologies Scrolltide could use. Its actual technology stack and hosting architecture have not been verified.

---

## 8. Possible Scrolltide Business Workflow

A possible customer journey:

```text
Scrolltide Website
       |
       v
Browse Animation Library
       |
       v
Choose Sienna Bridge
       |
       v
Purchase / Get Access
       |
       v
Copy the Prompt
       |
       v
Paste into Claude Code
       |
       v
AI Generates the Component
       |
       v
Add It to Your Website
```

Scrolltide does not necessarily need to host the customer's final website or run the animation for them.

The AI generates the code inside the customer's own project.

---

## 9. An Interesting Business Opportunity: Build Something Similar

You could create your own website inspired by Scrolltide.

For example, call it **MotionBlocks**.

The website could offer a library of animated website components.

### Possible Component Categories

1. Animated website footers.
2. Interactive hero sections.
3. Animated backgrounds.
4. 3D scrolling effects.
5. Animated navigation bars.
6. Interactive product showcases.
7. Animated cards.
8. Scroll-triggered animations.
9. Interactive illustrations.
10. Animated loading screens.

### Each Component Could Include

Every component could have:

1. **Live Preview:** Visitors can see the actual animation.
2. **Copyable AI Prompt:** Users can copy instructions for AI coding tools.
3. **Description:** Explain the animation and its functionality.
4. **Technology Requirements:** React, Tailwind CSS, Framer Motion, SVG, etc.
5. **Source Code Download:** Allow users to download the actual component.

---

## 10. Two Possible Products to Sell

There are two different ways to monetize this type of website.

### Product A: Prompt-Only

Customers purchase access to prompts.

**Advantages:**
- Easier to create and maintain.
- No need to distribute complete source code.
- Customers can customize the result using AI.
- Can support different AI coding tools.

**Disadvantages:**
- AI results can vary.
- Customers may need to troubleshoot generated code.
- The final result might not match the preview.

### Product B: Original Source Code

Customers purchase the actual reusable React component.

**Advantages:**
- More predictable results.
- Customers receive the original implementation.
- Easier to reproduce the preview.
- Less dependence on AI interpretation.

**Disadvantages:**
- More work to maintain.
- Components need documentation.
- Different projects may require different dependencies.
- Customers may need technical knowledge to integrate components.

---

## 11. Recommended Business Model

A combination of both products could be interesting.

| Plan | What Customers Receive |
|---|---|
| Free | Basic animation previews and limited prompts |
| Starter | Access to more prompts |
| Pro | Premium prompts and component source code |
| Developer | Full component library and commercial-use licensing |

You could also sell individual components instead of requiring a subscription.

---

## 12. Final Takeaway

There are three important concepts to understand:

1. **The preview:** A working animation implemented with frontend code.
2. **The prompt:** Instructions that tell an AI coding tool how to recreate the animation.
3. **The source code:** The actual implementation that produces the animation.

The most important business and technical distinction is between selling AI prompts and selling reusable React components.

If the goal is to help customers reproduce animations as accurately as possible, providing the original source code is more reliable than relying entirely on AI-generated code.

A website combining live previews, AI prompts, and downloadable source code could be an interesting product to build.
