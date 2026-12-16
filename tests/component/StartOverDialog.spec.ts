import { flushPromises, mount } from "@vue/test-utils"
import { afterEach, describe, expect, it } from "vitest"
import StartOverDialog from "@/components/StartOverDialog.vue"
import { i18n, translate } from "@/i18n"

let wrapper: ReturnType<typeof mount> | undefined

function mountDialog() {
  wrapper = mount(StartOverDialog, {
    global: { plugins: [i18n] },
    attachTo: document.body,
  })
  return wrapper
}

async function openDialog(view: ReturnType<typeof mount>) {
  await view.get("button").trigger("click")
  await flushPromises()
  return view.get('[role="alertdialog"]')
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ""
})

describe("StartOverDialog", () => {
  it("renders the locked title, body, and actions and emits confirm", async () => {
    const view = mountDialog()

    expect(view.text()).toContain(translate("common.actions.startOver"))

    const dialog = await openDialog(view)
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

    expect(view.emitted("confirm")).toHaveLength(1)
  })

  it("does not emit confirm on cancel", async () => {
    const view = mountDialog()
    const dialog = await openDialog(view)

    const cancel = dialog
      .findAll("button")
      .find((button) => button.text() === translate("common.actions.cancel"))!
    await cancel.trigger("click")
    await flushPromises()

    expect(view.emitted("confirm")).toBeUndefined()
  })

  it("does not emit confirm on Escape", async () => {
    const view = mountDialog()
    const dialog = await openDialog(view)

    await dialog.trigger("keydown", { key: "Escape" })
    await flushPromises()

    expect(view.emitted("confirm")).toBeUndefined()
  })
})
