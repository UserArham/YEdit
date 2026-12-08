#pragma once

#include <algorithm>
#include <iterator>

namespace yedit {

template <typename Container, typename Value>
bool contains(const Container& container, const Value& value) {
    using std::begin;
    using std::end;
    return std::find(begin(container), end(container), value) != end(container);
}

template <typename Container, typename Value>
bool erase_value(Container& container, const Value& value) {
    const auto old_size = container.size();
    container.erase(std::remove(container.begin(), container.end(), value),
                    container.end());
    return container.size() != old_size;
}

template <typename Container, typename Range>
void append(Container& destination, const Range& source) {
    destination.insert(destination.end(), source.begin(), source.end());
}

} // namespace yedit
