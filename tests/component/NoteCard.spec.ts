import { mount } from "@vue/test-utils"
import { describe, expect, it } from "vitest"
import NoteCard from "@/components/NoteCard.vue"
import type { TastingNoteDocument } from "@/domain/types"

const fullNote: TastingNoteDocument = {
  title: "Still · Red",
  sections: [
    {
      id: "appearance",
      heading: "APPEARANCE",
      body: "The wine is clear with a deep ruby colour.",
    },
    {
      id: "conclusions",
      heading: "CONCLUSIONS",
      body: "The wine is of very good quality.",
    },
  ],
}

describe("NoteCard", () => {
  it("renders the classification title and each section heading and prose", () => {
    const wrapper = mount(NoteCard, { props: { note: fullNote } })

    expect(wrapper.get("h2").text()).toBe("Still · Red")
    const headings = wrapper.findAll("h3").map((heading) => heading.text())
    expect(headings).toEqual(["APPEARANCE", "CONCLUSIONS"])
    expect(wrapper.text()).toContain(
      "The wine is clear with a deep ruby colour.",
    )
    expect(wrapper.text()).toContain("The wine is of very good quality.")
    expect(wrapper.text()).not.toContain("#")
    expect(wrapper.find("textarea").exists()).toBe(false)
    expect(wrapper.find('[contenteditable="true"]').exists()).toBe(false)

    wrapper.unmount()
  })

  it("renders only the classification title for a classification-only note", () => {
    const wrapper = mount(NoteCard, {
      props: { note: { title: "Still · Red", sections: [] } },
    })

    expect(wrapper.get("h2").text()).toBe("Still · Red")
    expect(wrapper.findAll("h3")).toHaveLength(0)
    expect(wrapper.findAll("section")).toHaveLength(0)

    wrapper.unmount()
  })
})
