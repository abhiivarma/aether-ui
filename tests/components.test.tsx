import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Accordion, Button, CodeBlock, NewsletterForm, Tabs } from '../src/index';
afterEach(cleanup);

describe('interactive component contracts', () => {
  it('buttons do not accidentally submit and disabled buttons do not invoke handlers', async () => {
    const click = vi.fn(); const submit = vi.fn(); const user = userEvent.setup();
    render(<form onSubmit={submit}><Button onClick={click}>Action</Button><Button disabled onClick={click}>Disabled</Button></form>);
    await user.click(screen.getByText('Action')); await user.click(screen.getByText('Disabled'));
    expect(click).toHaveBeenCalledTimes(1); expect(submit).not.toHaveBeenCalled();
  });
  it('tabs implement wrap, Home/End, selection, and unique instance relationships', async () => {
    const items = [{ id: 'one', label: 'One', content: 'First content' }, { id: 'two', label: 'Two', content: 'Second content' }];
    const user = userEvent.setup();
    render(<><Tabs label="First" items={items} /><Tabs label="Second" items={items} /></>);
    const first = within(screen.getByRole('tablist', { name: 'First' }));
    const one = first.getByRole('tab', { name: 'One' }); const two = first.getByRole('tab', { name: 'Two' });
    one.focus(); await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(two); expect(two.getAttribute('aria-selected')).toBe('true');
    await user.keyboard('{Home}'); expect(document.activeElement).toBe(one);
    await user.keyboard('{End}'); expect(document.activeElement).toBe(two);
    await user.keyboard('{ArrowRight}'); expect(document.activeElement).toBe(one);
    const ids = [...document.querySelectorAll('[id]')].map(element => element.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const tab of screen.getAllByRole('tab')) expect(document.getElementById(tab.getAttribute('aria-controls')!)).not.toBeNull();
  });
  it('tabs tolerate items changing and an empty collection', () => {
    const { rerender } = render(<Tabs label="Dynamic" items={[{ id: 'a', label: 'A', content: 'Alpha' }]} />);
    rerender(<Tabs label="Dynamic" items={[{ id: 'b', label: 'B', content: 'Beta' }]} />);
    expect(screen.getByRole('tab', { name: 'B' }).getAttribute('aria-selected')).toBe('true');
    rerender(<Tabs label="Dynamic" items={[]} />); expect(screen.queryAllByRole('tab')).toHaveLength(0);
  });
  it('uses native disclosure markup', () => {
    render(<Accordion items={[{ id: 'a', title: 'Question', content: 'Answer' }]} />);
    expect(screen.getByText('Question').tagName).toBe('SUMMARY');
    expect(screen.getByText('Question').parentElement?.tagName).toBe('DETAILS');
  });
  it('reports clipboard failure and then recovers on retry', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockRejectedValueOnce(new Error('denied')).mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<CodeBlock code="example" />);
    await user.click(screen.getByRole('button')); expect(screen.getByRole('status').textContent).toContain('unavailable');
    await user.click(screen.getByRole('button')); expect(screen.getByRole('status').textContent).toBe('Copied');
    expect(writeText).toHaveBeenLastCalledWith('example');
  });
  it('forms expose pending, error, retry and real success', async () => {
    const user = userEvent.setup();
    let reject!: (reason: Error) => void;
    const subscribe = vi.fn().mockImplementationOnce(() => new Promise<void>((_, rejectPromise) => { reject = rejectPromise; })).mockResolvedValueOnce(undefined);
    render(<NewsletterForm onSubscribe={subscribe} />);
    await user.type(screen.getByLabelText('Email address'), 'person@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);
    reject(new Error('failed'));
    expect((await screen.findByText('Could not subscribe. Please try again.')).textContent).toContain('try again');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('status').textContent).toBe('Subscribed successfully.');
    expect(subscribe).toHaveBeenLastCalledWith('person@example.com');
  });
  it('native email validity blocks invalid requests', () => {
    const subscribe = vi.fn(); render(<NewsletterForm onSubscribe={subscribe} />);
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'not-an-email' } });
    expect((screen.getByLabelText('Email address') as HTMLInputElement).checkValidity()).toBe(false);
    expect(subscribe).not.toHaveBeenCalled();
  });
});
