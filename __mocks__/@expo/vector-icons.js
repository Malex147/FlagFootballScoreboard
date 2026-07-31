/**
 * Mock for @expo/vector-icons
 * Renders each icon as a <Text> element with a testID for easy querying in tests.
 */
const React = require('react');
const { Text } = require('react-native');

const createIconSet = () => {
  const Icon = ({ name, size, color, style, testID, ...rest }) =>
    React.createElement(
      Text,
      { testID: testID ?? `icon-${name}`, style, ...rest },
      name,
    );
  return Icon;
};

const Ionicons = createIconSet();
const MaterialIcons = createIconSet();
const FontAwesome = createIconSet();
const AntDesign = createIconSet();
const Feather = createIconSet();
const MaterialCommunityIcons = createIconSet();

module.exports = {
  Ionicons,
  MaterialIcons,
  FontAwesome,
  AntDesign,
  Feather,
  MaterialCommunityIcons,
  createIconSet,
  default: Ionicons,
};
