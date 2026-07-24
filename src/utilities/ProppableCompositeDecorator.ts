/*
source: https://github.com/facebook/draft-js/issues/1292#issuecomment-488581125

This overrides the Draft CompositeDecorator class. The only change is to the
`callback` function where an extra `props` paramter was added to enable
passing extra data to the decorator components.

e.g. callback(start, end, { myExtraProp: value })
     // then in the component...
     props.myExtraProp
*/

import { ContentBlock, ContentState } from "draft-js"
import Immutable from "immutable"

const { List } = Immutable

const DELIMITER = "."

function canOccupySlice(decorations: any[], start: number, end: number) {
  for (let ii = start; ii < end; ii++) {
    if (decorations[ii] !== null) {
      return false
    }
  }
  return true
}

/**
 * Splice the specified component into our decoration array at the desired
 * range.
 */
function occupySlice(targetArr: any[], start: number, end: number, componentKey: string) {
  for (let ii = start; ii < end; ii++) {
    targetArr[ii] = componentKey
  }
}

/**
 * A CompositeDraftDecorator traverses through a list of DraftDecorator
 * instances to identify sections of a ContentBlock that should be rendered
 * in a "decorated" manner. For example, hashtags, mentions, and links may
 * be intended to stand out visually, be rendered as anchors, etc.
 *
 * The list of decorators supplied to the constructor will be used in the
 * order they are provided. This allows the caller to specify a priority for
 * string matching, in case of match collisions among decorators.
 *
 * For instance, I may have a link with a `#` in its text. Though this section
 * of text may match our hashtag decorator, it should not be treated as a
 * hashtag. I should therefore list my link DraftDecorator
 * before my hashtag DraftDecorator when constructing this composite
 * decorator instance.
 *
 * Thus, when a collision like this is encountered, the earlier match is
 * preserved and the new match is discarded.
 */
export class ProppableCompositeDecorator {
  private _decorators: ProppableDraftDecorator[]

  private _props: Record<string, object | undefined>

  constructor(decorators: ProppableDraftDecorator[]) {
    this._decorators = decorators.slice()
    this._props = {}
  }

  getDecorations(contentBlock: ContentBlock, contentState: ContentState) {
    const decorations = Array(contentBlock.getText().length).fill(null)

    this._decorators.forEach((/* object */ decorator, ii: number) => {
      let counter = 0
      const strategy = decorator.strategy
      const callback = (start: number, end: number, props?: object) => {
        // Find out if any of our matching range is already occupied
        // by another decorator. If so, try to wrap around it. Otherwise, store
        // the component key for rendering.
        if (canOccupySlice(decorations, start, end)) {
          const key = ii + DELIMITER + counter + DELIMITER + contentBlock.getKey()
          occupySlice(decorations, start, end, key)
          this._props[key] = props
          counter++
        }
      }
      strategy(contentBlock, callback, contentState)
    })
    return List(decorations)
  }

  getComponentForKey(key: string) {
    const componentKey = parseInt(key.split(DELIMITER)[0], 10)
    return this._decorators[componentKey].component
  }

  getPropsForKey(key: string) {
    const propsForKey = this._props[key]
    const componentKey = parseInt(key.split(DELIMITER)[0], 10)
    return { ...this._decorators[componentKey].props, ...propsForKey }
  }
}

/**
 * ProppableCompositeDecorator version of DraftDecorator
 */
export type ProppableDraftDecorator = {
  // TODO: use generics instead of any
  component: React.ComponentType<DecoratorProps & any>
  props?: object
  strategy: (
    block: ContentBlock,
    callback: (start: number, end: number, proppableOptions?: object) => void,
    contentState: ContentState,
  ) => void
}

export interface DecoratorProps {
  blockKey: string
  children: React.ReactNode
  contentState: ContentState
  decoratedText: string
  offsetKey: string
  start: number
}
