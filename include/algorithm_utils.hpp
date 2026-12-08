#pragma once

#include <algorithm>
#include <iterator>
#include <vector>

namespace yedit {

template <typename Iterator, typename Value>
auto find_index(Iterator first, Iterator last, const Value& value)
    -> decltype(std::distance(first, first)) {
    const auto found = std::find(first, last, value);
    return found == last ? std::distance(first, last) : std::distance(first, found);
}

template <typename InputIterator, typename OutputIterator, typename Function>
void transform_copy(InputIterator first, InputIterator last,
                    OutputIterator output, Function function) {
    std::transform(first, last, output, function);
}

template <typename Range, typename Predicate>
bool all_of(const Range& range, Predicate predicate) {
    using std::begin;
    using std::end;
    return std::all_of(begin(range), end(range), predicate);
}

} // namespace yedit
