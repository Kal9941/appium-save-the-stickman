// Base Page Object — selector + action only; never HTTP, mocks or assertions (AGENTS.md `R-POM`).
// Tag inventory per screen: app-save-the-stickman/.agents/PROJECT_CONTEXT.md §10 (single source).
// Ported from appium-prime-visita-3/tests/pages/BasePage.js.
export class BasePage {
  constructor(driver) {
    this.driver = driver
  }

  // Compose `testTag` exposed as `resource-id` (`testTagsAsResourceId` in the app's MainActivity).
  // UiSelector instead of `id=`/`~`: UiAutomator2's `id` strategy may prefix `<package>:id/` to an id
  // without one, and a Compose resource-id is the raw tag.
  static selector(tag) {
    return `android=new UiSelector().resourceId("${tag}")`
  }

  byTag(tag) {
    return this.driver.$(BasePage.selector(tag))
  }

  // Full regex over the resource-id. NO backslash: Appium's UiSelector parser does not interpret the
  // escape — use a class like [0-9]. E.g. `^points_row_level_[0-9]+$`.
  byTagRegex(regex) {
    return this.driver.$(`android=new UiSelector().resourceIdMatches("${regex}")`)
  }

  // How many elements carry the tag right now (no wait) — to decide what the screen MUST show from real
  // data, never to make an assertion conditional (`[R-AFP]`).
  async count(tag) {
    return (await this.driver.$$(BasePage.selector(tag))).length
  }

  async textOf(tag) {
    return (await this.waitForVisible(tag)).getText()
  }

  // Attribute of the node found by id: `checked`, `enabled`, `selected`, `bounds`, `text`,
  // `content-desc` (`[R-ID]`).
  async attribute(tag, name) {
    return (await this.waitForVisible(tag)).getAttribute(name)
  }

  // Spoken description of an icon button: Compose puts `contentDescription` on the icon INSIDE the tagged
  // button, so read the button's own `content-desc` or else its first described child — by id, no XPath.
  async descriptionOf(tag) {
    const own = await this.attribute(tag, 'content-desc')
    if (own) return own
    const icon = await this.driver.$(
      `android=new UiSelector().resourceId("${tag}").childSelector(new UiSelector().descriptionMatches(".+"))`)
    await icon.waitForExist({ timeout: 5000 })
    return icon.getAttribute('content-desc')
  }

  async isEnabled(tag) { return (await this.attribute(tag, 'enabled')) === 'true' }

  // "[l,t][r,b]" → { l, t, r, b }.
  static bounds(text) {
    const [l, t, r, b] = text.match(/\d+/g).map(Number)
    return { l, t, r, b }
  }

  // Label of a button/chip: in Compose the container with the id does NOT aggregate its children's text;
  // the text sits in a child TextView WITHOUT an id, inside the container's bounds. The anchor is still
  // the id (`[R-ID]`).
  async labelOf(tag) {
    const owner = BasePage.bounds(await this.attribute(tag, 'bounds'))
    const children = await this.driver.$$('android=new UiSelector().className("android.widget.TextView")')
    const texts = []
    for (const child of children) {
      const c = BasePage.bounds(await child.getAttribute('bounds'))
      if (c.l >= owner.l && c.t >= owner.t && c.r <= owner.r && c.b <= owner.b) texts.push(await child.getText())
    }
    return texts.join(' ').replace(/\s+/g, ' ').trim()
  }

  // Waits for the first VISIBLE element with the tag. Uses `$$` (not `$`) because wdio fails in strict
  // mode when an id appears twice — it happens during screen transitions (outgoing and incoming screens
  // coexist for ~300 ms).
  async waitForVisible(tag, timeout = 10000) {
    let found = null
    await this.driver.waitUntil(async () => {
      for (const el of await this.driver.$$(BasePage.selector(tag))) {
        if (await el.isDisplayed()) { found = el; return true }
      }
      return false
    }, { timeout, timeoutMsg: `element ("${tag}") still not displayed after ${timeout}ms` })
    return found
  }

  // Waits until no element with the tag is displayed (spinners such as `game_loading`).
  async waitForGone(tag, timeout = 15000) {
    await this.driver.waitUntil(async () => {
      for (const el of await this.driver.$$(BasePage.selector(tag))) {
        if (await el.isDisplayed()) return false
      }
      return true
    }, { timeout, timeoutMsg: `element ("${tag}") still displayed after ${timeout}ms` })
  }

  async tap(tag) {
    const el = await this.waitForVisible(tag)
    // `waitForClickable` exists only for browsers; in a native app: visible + enabled.
    await el.waitForEnabled({ timeout: 10000 })
    await el.click()
  }

  async type(tag, value) {
    const el = await this.waitForVisible(tag)
    await el.click()
    await el.setValue(value)
  }

  // UiAutomator2 native swipe (`direction`: up|down|left|right). Scrolling a list = swiping the
  // opposite way (`up` scrolls the content down). Rows below the fold exist only after scrolling.
  async swipe(tag, direction, percent = 0.75) {
    const el = await this.waitForVisible(tag)
    await this.driver.execute('mobile: swipeGesture', { elementId: el.elementId, direction, percent })
  }

  // Scrolls the screen content until an element with the tag is displayed (rows below the fold of a
  // `LazyColumn` exist only after scrolling). Polling with an explicit exit condition (`R-WAIT`).
  async scrollUntilVisible(tag, maxSwipes = 6) {
    for (let i = 0; i <= maxSwipes; i++) {
      for (const el of await this.driver.$$(BasePage.selector(tag))) {
        if (await el.isDisplayed()) return el
      }
      const { width, height } = await this.driver.getWindowSize()
      await this.driver.execute('mobile: scrollGesture', {
        left: Math.round(width * 0.1), top: Math.round(height * 0.25), width: Math.round(width * 0.8), height: Math.round(height * 0.5),
        direction: 'down', percent: 0.6,
      })
    }
    throw new Error(`element ("${tag}") still not displayed after ${maxSwipes} scrolls`)
  }

  // Closes the keyboard only if open (BACK with the keyboard closed navigates back).
  async hideKeyboardIfShown() {
    if (await this.driver.isKeyboardShown()) await this.driver.hideKeyboard().catch(() => {})
  }
}
