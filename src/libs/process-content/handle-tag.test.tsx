import { isValidElement, ReactElement, ReactNode } from 'react'
import { describe, expect, it } from 'vitest'

import { handleTag } from './handle-tag'

const getKanbanTagElements = (nodes: ReactNode[]) =>
  nodes.map((node: ReactNode) => {
    if (!isValidElement(node))
      return undefined;

    const divElement: ReactElement<any> = node;
    if (!divElement || divElement.type !== 'div')
      return undefined;

    const aElement: ReactElement<any> = divElement.props?.children;
    if (!aElement || aElement.type !== 'a')
      return undefined;

    return { div: divElement, a: aElement };
  }).filter(item => item !== undefined);

const getValidKanbanTags = (nodes: ReactNode[]) =>
  getKanbanTagElements(nodes).map((item: { div: ReactElement<any>, a: ReactElement<any> }) => {
    const tag = item.a.props.children;

    // The element is not valid if any properties don't match
    if (!item.div.key?.startsWith(tag) || item.a.props.href !== `logseq://graph/nAmE?page=${tag}`)
      return undefined;

    return tag;
  }).filter(tag => tag !== undefined);

describe('handleTag', () => {
  it.each([
    ['[[TEST]] page no tags', []],
    ['#Abcd simple ascii', ['Abcd']],
    ['#[[GHIJ K L]] brackets spaces', ['GHIJ K L']],
    ['#Kúpiť simple unicode', ['Kúpiť']],
    ['#[[Kúpiť ť, 平仮名]] brackets unicode spaces', ['Kúpiť ť, 平仮名']],
    ['#平仮名 kanji test', ['平仮名']],
    ['#اَلْعَرَبِيَّةُ arabic test', ['اَلْعَرَبِيَّةُ']],
    ['## two hashes', []],
    ['#aaa; simple semicolon', ['aaa']],
    ["#O'Brian simple obrian no space", ['O']],
    ["#[[O'Brian]] brackets obrian no space", ["O'Brian"]],
    ["#[[O' Brian]] brackets obrian with space", ["O' Brian"]],
    ['#abc,, simple comma comma', ['abc']],
    ['#abc[[xxx]] simple with brackets', ['abc[[xxx]]']],
    ['#abc# aaa simple hash ascii', ['abc']],
    ['#ghj#klm two simple tags without space', ['ghj', 'klm']],
    ['#[[whatever 123,*^][ [[ EvEnMoRe]] brackets with brackets inside', ['whatever 123,*^][ [[ EvEnMoRe']],
    ['#test[test aaa simple with open bracket middle', ['test[test']],
    ['#[test aaa simple with open bracket beginning', ['[test']],
  ])('correctly parses "%s"', (input: string, tags: string[]) => {
    const output = handleTag(input, 'nAmE');
    expect(getValidKanbanTags(output)).toEqual(tags);
  })
})
