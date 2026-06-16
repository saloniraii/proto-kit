/**
 * Mock Files attached to records. Feeds the Files related list card.
 */

const FILES = {
    'contact:ct3': [
        { id: 'f3a', name: 'Q2 Pricing Proposal.pdf', sizeLabel: '1.2 MB', type: 'pdf', modifiedLabel: '2 days ago' },
        { id: 'f3b', name: 'Brand Styles Deck.pptx', sizeLabel: '4.8 MB', type: 'pptx', modifiedLabel: '1 week ago' },
        { id: 'f3c', name: 'QBR Notes.docx', sizeLabel: '320 KB', type: 'docx', modifiedLabel: '2 weeks ago' },
    ],
    'contact:ct1': [
        { id: 'f1a', name: 'West Coast Expansion Brief.pdf', sizeLabel: '820 KB', type: 'pdf', modifiedLabel: '4 days ago' },
    ],
    'contact:ct2': [
        { id: 'f2a', name: 'Acme Exec Summary.pdf', sizeLabel: '1.4 MB', type: 'pdf', modifiedLabel: '5 days ago' },
    ],
};

export function getFilesForContact(contactId) {
    return FILES[`contact:${contactId}`] || [];
}

export function getFilesForAccount(accountId) {
    return FILES[`account:${accountId}`] || [];
}
