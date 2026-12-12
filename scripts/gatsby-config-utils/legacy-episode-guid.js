const crypto = require('crypto');

// Podcast apps identify episodes by their RSS <guid>, so it must never change
// for an episode that has already been published. The feeds originally used
// the Gatsby node id produced by gatsby-source-contentful v2, which newer
// versions of the plugin generate differently. This reproduces the v2 id:
//
//   createNodeId(`${spaceId}___${fixId(contentfulId)}`)
//
// where createNodeId is a UUID v5 namespaced by the plugin name, and fixId
// prefixes ids that start with a digit with `c`.

const GATSBY_SEED = `638f7a53-c567-4eca-8fc1-b23efb1cfb2b`;
const PLUGIN_NAME = `gatsby-source-contentful`;

const uuidToBytes = uuid => Buffer.from(uuid.replace(/-/g, ''), 'hex');

const uuidv5 = (name, namespace) => {
  const bytes = crypto
    .createHash('sha1')
    .update(uuidToBytes(namespace))
    .update(name, 'utf8')
    .digest()
    .slice(0, 16);
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString('hex');
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join('-');
};

const NAMESPACE = uuidv5(PLUGIN_NAME, GATSBY_SEED);

const fixId = id => (/^\d/.test(id) ? `c${id}` : id);

const legacyEpisodeGuid = ({ spaceId, contentful_id }) =>
  uuidv5(`${spaceId}___${fixId(contentful_id)}`, NAMESPACE);

module.exports = legacyEpisodeGuid;
