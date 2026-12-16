import { flushPromises, mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import StartOverDialog from "@/components/StartOverDialog.vue"
import { i18n, translate } from "@/i18n"

describe("StartOverDialog", () => {
  it("renders the locked title, body, and actions and emits confirm", async () => {
    const wrapper = mount(StartOverDialog, {
      global: { plugins: [i18n] },
      attachTo: document.body,
    })

    expect(wrapper.text()).toContain(translate("common.actions.startOver"))

    await wrapper.get("button").trigger("click")
    await flushPromises()

    const dialog = wrapper.get('[role="alertdialog"]')
    expect(dialog.text()).toContain(translate("wizard.dialog.startOver.title"))
    expect(dialog.text()).toContain(translate("wizard.dialog.startOver.body"))

    const buttons = dialog.findAll("button")
    const cancel = buttons.find(
      (button) => button.text() === translate("common.actions.cancel"),
    )
    const confirm = buttons.find(
      (button) => button.text() === translate("common.actions.startOver"),
    )
    expect(cancel).toBeDefined()
    expect(confirm).toBeDefined()

    await confirm!.trigger("click")
    await flushPromises()

    expect(wrapper.emitted("confirm")).toHaveLength(1)

    wrapper.unmount()
  })
})
